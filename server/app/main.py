import json
import os
import uuid
from datetime import datetime

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import create_engine, inspect

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class DbInfo(BaseModel):
    dialect: str	# mysql, postgresql 등
    host: str		# 데이터베이스 호스트
    port: str		# 데이터베이스 포트
    user: str		# 데이터베이스 사용자 이름
    password: str	# 데이터베이스 비밀번호
    database: str	# 데이터베이스 이름

class TableSchemaRequest(BaseModel):
    dialect: str
    host: str
    port: str
    user: str
    password: str
    database: str
    table_names: list[str]

class Snapshot(BaseModel):
    snapshot_id: str
    name: str
    selected_tables: list[str]
    mode: str
    viewport: dict
    nodes: list[dict]

class ProjectData(BaseModel):
    project_name: str
    db_info: dict
    snapshots: list[Snapshot]
    active_snapshot_id: str
    
def create_db_url(info: DbInfo):
    return f"{info.dialect}://{info.user}:{info.password}@{info.host}:{info.port}/{info.database}"

@app.post("/tables")
def list_tables(info: DbInfo):
    engine = create_engine(create_db_url(info))
    inspector = inspect(engine)
    
    table_names = inspector.get_table_names()
    result = []
    
    with engine.connect() as conn:
        for table in table_names:
            table_comment = ""
            
            if info.dialect == "mysql":
                comment_result = conn.execute(
                    f"SELECT table_comment FROM information_schema.tables "
                    f"WHERE table_schema = '{info.database}' AND table_name = '{table}'"
                ).fetchone()
                table_comment = comment_result[0] if comment_result else ""
            else:  # PostgreSQL
                table_comment = inspector.get_table_comment(table).get("text", "")
            
            result.append({
                "tables_en": table,
                "tables_kr": table_comment
            })
    
    return result


@app.post("/table-schema")
def table_schema(request: TableSchemaRequest):
    db_url = f"{request.dialect}://{request.user}:{request.password}@{request.host}:{request.port}/{request.database}"
    engine = create_engine(db_url)
    inspector = inspect(engine)

    result = {}

    with engine.connect() as conn:
        for table in request.table_names:
            # Column 기본 정보
            columns = inspector.get_columns(table)
            
            # PK 정보
            pk_info = inspector.get_pk_constraint(table)
            pk_cols = set(pk_info.get("constrained_columns", []))

            # FK 정보
            fk_info = inspector.get_foreign_keys(table)
            fk_cols = set(col for fk in fk_info for col in fk.get("constrained_columns", []))

            # MySQL/PostgreSQL에서 추가 정보 조회 (AI, comment)
            if request.dialect == "mysql":
                extra_cols = conn.execute(f"SHOW FULL COLUMNS FROM `{table}`").fetchall()
                extra_info = {row[0]: row for row in extra_cols}
                
                # Table comment
                table_comment = conn.execute(
                    f"SELECT table_comment FROM information_schema.tables "
                    f"WHERE table_schema = '{request.database}' AND table_name = '{table}'"
                ).fetchone()[0]
                
                result[table] = {
                    "physical": [
                        {
                            "name": col["name"],
                            "type": str(col["type"]),
                            "nullable": col["nullable"],
                            "pk": col["name"] in pk_cols,
                            "fk": col["name"] in fk_cols,
                            "ai": "auto_increment" in extra_info[col["name"]][5]
                        }
                        for col in columns
                    ],

                    "logical": [
                        {
                            "name": col["name"],
                            "comment": extra_info[col["name"]][8],
                            "pk": col["name"] in pk_cols,
                            "fk": col["name"] in fk_cols,
                            "table_comment": table_comment
                        }
                        for col in columns
                    ]
                }
            else:  # PostgreSQL
                result[table] = {
                    "physical": [
                        {
                            "name": col["name"],
                            "type": str(col["type"]),
                            "nullable": col.get("nullable", True),
                            "pk": col["name"] in pk_cols,
                            "fk": col["name"] in fk_cols,
                            "ai": col.get("autoincrement", False)
                        }
                        for col in columns
                    ],

                    "logical": [
                        {
                            "name": col["name"],
                            "comment": col.get("comment", ""),
                            "pk": col["name"] in pk_cols,
                            "fk": col["name"] in fk_cols,
                            "table_comment": inspector.get_table_comment(table).get("text", "")
                        }
                        for col in columns
                    ]
                }

    return result

# 프로젝트 저장 디렉토리
PROJECTS_DIR = "projects"
if not os.path.exists(PROJECTS_DIR):
    os.makedirs(PROJECTS_DIR)

@app.post("/save-project")
def save_project(project: ProjectData):
    project_id = str(uuid.uuid4())
    timestamp = datetime.now().isoformat()
    
    project_file = {
        "project_id": project_id,
        "project_name": project.project_name,
        "timestamp": timestamp,
        "db_info": project.db_info,
        "snapshots": [snapshot.dict() for snapshot in project.snapshots],
        "active_snapshot_id": project.active_snapshot_id
    }
    
    file_path = os.path.join(PROJECTS_DIR, f"{project_id}.json")
    with open(file_path, "w", encoding="utf-8") as f:
        json.dump(project_file, f, ensure_ascii=False, indent=2)
    
    return {"project_id": project_id, "timestamp": timestamp}

@app.put("/update-project/{project_id}")
def update_project(project_id: str, project: ProjectData):
    file_path = os.path.join(PROJECTS_DIR, f"{project_id}.json")
    
    if not os.path.exists(file_path):
        return {"error": "Project not found"}
    
    with open(file_path, "r", encoding="utf-8") as f:
        existing_data = json.load(f)
    
    existing_data["project_name"] = project.project_name
    existing_data["db_info"] = project.db_info
    existing_data["snapshots"] = [snapshot.dict() for snapshot in project.snapshots]
    existing_data["active_snapshot_id"] = project.active_snapshot_id
    existing_data["timestamp"] = datetime.now().isoformat()
    
    with open(file_path, "w", encoding="utf-8") as f:
        json.dump(existing_data, f, ensure_ascii=False, indent=2)
    
    return {"success": True, "timestamp": existing_data["timestamp"]}

@app.get("/list-projects")
def list_projects():
    projects = []
    for filename in os.listdir(PROJECTS_DIR):
        if filename.endswith(".json"):
            file_path = os.path.join(PROJECTS_DIR, filename)
            with open(file_path, "r", encoding="utf-8") as f:
                data = json.load(f)
                projects.append({
                    "project_id": data["project_id"],
                    "project_name": data["project_name"],
                    "timestamp": data["timestamp"],
                    "database": data["db_info"].get("database"),
                    "snapshots_count": len(data["snapshots"])
                })
    
    return sorted(projects, key=lambda x: x["timestamp"], reverse=True)

@app.get("/load-project/{project_id}")
def load_project(project_id: str):
    file_path = os.path.join(PROJECTS_DIR, f"{project_id}.json")
    
    if not os.path.exists(file_path):
        return {"error": "Project not found"}
    
    with open(file_path, "r", encoding="utf-8") as f:
        project_data = json.load(f)
    
    return project_data
    return layout_data

