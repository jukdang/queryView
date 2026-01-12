import { faClose } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Parser, type AST } from "node-sql-parser";
import { useState } from "react";
import { createPortal } from "react-dom";
import type { LogicalColumn, PhysicalColumn, TableSchemaResponse } from "../types/db";

interface SQLModalProps {
	setIsModalOpen: (open: boolean) => void;
	addSchemaToMemory: (newSchemas: Record<string, any>, newTablesKr: string[], newTablesEn: string[]) => void;
}

const SQLModal = ({ setIsModalOpen, addSchemaToMemory }: SQLModalProps) => {
	const [dbType, setDbType] = useState<"postgresql" | "mysql">("postgresql");
	const [sqlInput, setSqlInput] = useState(` 
		CREATE TABLE "svc_test" (
			"sn" SERIAL NOT NULL,
			"prnt_qst_sn" INTEGER NULL DEFAULT NULL,
			"qst_sn" INTEGER NOT NULL,
			"cn" TEXT NOT NULL,
			"reg_id" VARCHAR(255) NOT NULL,
			"reg_dt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
			"mdfcn_id" VARCHAR(255) NULL DEFAULT NULL::character varying,
			"mdfcn_dt" TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
			"read_yn" CHAR(1) NULL DEFAULT 'N',
			PRIMARY KEY ("sn"),
			CONSTRAINT "FK_svc_test_svc_cnstn_qna_qstn" FOREIGN KEY ("qst_sn") REFERENCES "svc_cnstn_qna_qstn" ("sn") ON UPDATE CASCADE ON DELETE CASCADE
		)
		;
		COMMENT ON TABLE "svc_test" IS '전문가 QNA 답변 테이블';
		COMMENT ON COLUMN "svc_test"."sn" IS '일련번호';
		COMMENT ON COLUMN "svc_test"."prnt_qst_sn" IS '부모 질문 일련번호';
		COMMENT ON COLUMN "svc_test"."qst_sn" IS '질문 일련번호';
		COMMENT ON COLUMN "svc_test"."cn" IS '내용';
		COMMENT ON COLUMN "svc_test"."reg_id" IS '등록 아이디';
		COMMENT ON COLUMN "svc_test"."reg_dt" IS '등록 일시';
		COMMENT ON COLUMN "svc_test"."mdfcn_id" IS '수정 아이디';
		COMMENT ON COLUMN "svc_test"."mdfcn_dt" IS '수정 일시';
		COMMENT ON COLUMN "svc_test"."read_yn" IS '조회 여부 (Y:완료, N:미완료)';
		CREATE INDEX "idx_svc_test_prnt_qst_sn" ON "svc_test" ("prnt_qst_sn");
		CREATE INDEX "idx_svc_test_qst_sn" ON "svc_test" ("qst_sn");
		CREATE INDEX "idx_svc_test_reg_id" ON "svc_test" ("reg_id");
		CREATE INDEX "idx_svc_test_reg_dt" ON "svc_test" ("reg_dt");
		
		
		`);

	const convertASTToTableModel = (sql: string): { result: TableSchemaResponse; newTableKr: string[]; newTableEn: string[] } => {
		const parser = new Parser();
		const result: TableSchemaResponse = {};
		const newTableKr: string[] = [];
		const newTableEn: string[] = [];

		try {
			// SQL을 파싱 (PostgreSQL 먼저 시도, 실패하면 MySQL)
			const ast: AST | AST[] = parser.astify(sql, { database: dbType });

			const statements = Array.isArray(ast) ? ast : [ast];

			// 테이블별 데이터 저장소
			const tablesData: Record<
				string,
				{
					physical: PhysicalColumn[];
					tableComment: string;
					columnComments: Record<string, string>;
				}
			> = {};

			// 각 statement 처리
			statements.forEach((stmt: any) => {
				if (stmt.type === "create" && stmt.keyword === "table") {
					// CREATE TABLE 처리
					const tableName = stmt.table[0].table;

					// 테이블 데이터 초기화
					if (!tablesData[tableName]) {
						tablesData[tableName] = {
							physical: [],
							tableComment: "",
							columnComments: {},
						};
					}

					// MySQL의 경우 테이블 COMMENT 처리
					if (dbType === "mysql" && stmt.table_options) {
						const commentOption = stmt.table_options.find((opt: any) => opt.keyword === "comment");
						if (commentOption) {
							tablesData[tableName].tableComment = commentOption.value.replace(/'/g, "") || "";
							if (!newTableEn.includes(tableName)) {
								newTableKr.push(tablesData[tableName].tableComment);
								newTableEn.push(tableName);
							}
						}
					}

					// 컬럼 정의 처리
					stmt.create_definitions?.forEach((def: any) => {
						if (def.resource === "column") {
							// 컬럼명 추출 (MySQL과 PostgreSQL 구조 차이 처리)
							const columnName = def.column.column?.expr?.value || def.column.column || def.column;
							const dataType = def.definition.dataType;

							// NULL 제약조건 확인
							const isNullable = !def.nullable || def.nullable.value === "null";

							// PRIMARY KEY 확인
							const isPrimaryKey = def.primary_key || false;

							// AUTO INCREMENT 확인 (SERIAL 타입 포함)
							const isAutoIncrement = dataType.toLowerCase().includes("serial") || def.auto_increment === true;

							// MySQL 컬럼 COMMENT 처리
							let columnComment = "";
							if (dbType === "mysql" && def.comment) {
								columnComment = def.comment.value?.value || def.comment.value || "";
							}

							tablesData[tableName].physical.push({
								name: columnName,
								type: dataType,
								nullable: isNullable,
								pk: isPrimaryKey,
								fk: false,
								fk_info: undefined,
								ai: isAutoIncrement,
							});

							// MySQL의 경우 바로 columnComments에 추가
							if (columnComment) {
								tablesData[tableName].columnComments[columnName] = columnComment;
							}
						}
					});

					// PRIMARY KEY 및 FOREIGN KEY 제약조건 별도 처리
					stmt.create_definitions?.forEach((def: any) => {
						if (def.constraint_type === "primary key") {
							const pkColumns = def.definition.map((d: any) => {
								// MySQL과 PostgreSQL 구조 차이 처리
								return d.column?.expr?.value || d.column || d;
							});
							tablesData[tableName].physical.forEach((col) => {
								if (pkColumns.includes(col.name)) {
									col.pk = true;
								}
							});
						} else if (def.constraint_type === "FOREIGN KEY") {
							const fkColumns = def.definition.map((d: any) => {
								return d.column?.expr?.value || d.column || d;
							});
							const refTable = def.reference_definition?.table?.[0]?.table;
							const refColumn =
								def.reference_definition?.definition?.[0]?.column?.expr?.value ||
								def.reference_definition?.definition?.[0]?.column ||
								null;
							const constraintName = def.constraint || null;

							tablesData[tableName].physical.forEach((col) => {
								if (fkColumns.includes(col.name)) {
									col.fk = true;
									col.fk_info = {
										constraint_name: constraintName,
										referred_table: refTable,
										referred_column: refColumn,
									};
								}
							});
						}
					});
				} else if (stmt.type === "comment") {
					// PostgreSQL COMMENT 처리
					if (stmt.target.type === "table") {
						const tableName = stmt.target.name.table;
						const tableComment = stmt.expr.expr.value;

						if (!tablesData[tableName]) {
							tablesData[tableName] = {
								physical: [],
								tableComment: "",
								columnComments: {},
							};
						}

						tablesData[tableName].tableComment = tableComment;
						if (!newTableEn.includes(tableName)) {
							newTableKr.push(tableComment);
							newTableEn.push(tableName);
						}
					} else if (stmt.target.type === "column") {
						const tableName = stmt.target.name.table;
						const colName = stmt.target.name.column.expr.value;
						const colComment = stmt.expr.expr.value;

						if (!tablesData[tableName]) {
							tablesData[tableName] = {
								physical: [],
								tableComment: "",
								columnComments: {},
							};
						}

						tablesData[tableName].columnComments[colName] = colComment;
					}
				}
			});

			// 각 테이블별로 logical 데이터 생성 및 result에 추가
			Object.entries(tablesData).forEach(([tableName, tableData]) => {
				const logical: LogicalColumn[] = tableData.physical.map((col) => ({
					name: col.name,
					comment: tableData.columnComments[col.name] || "",
					pk: col.pk,
					fk: col.fk,
					fk_info: col.fk_info,
					table_comment: tableData.tableComment,
				}));

				result[tableName] = {
					physical: tableData.physical,
					logical,
				};
			});

			console.log(result, newTableKr, newTableEn, ast);
			return { result, newTableKr, newTableEn };
		} catch (error: any) {
			console.error("SQL 파싱 오류:", error);
			throw new Error(`SQL 파싱 실패: ${error.message}`);
		}
	};

	const handleSubmit = () => {
		try {
			const { result, newTableKr, newTableEn } = convertASTToTableModel(sqlInput);
			console.log("파싱된 데이터:", result);
			addSchemaToMemory(result, newTableKr, newTableEn);

			setIsModalOpen(false);
		} catch (error: any) {
			console.error("SQL 파싱 오류:", error);
			alert(`SQL 파싱 중 오류가 발생했습니다: ${error.message}`);
		}
	};

	return createPortal(
		<div className="fixed inset-0 flex items-center justify-center z-[9990]">
			<div className="bg-gray-500 opacity-50 w-full absolute h-full" onClick={() => setIsModalOpen(false)}></div>
			<div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-2xl mx-4 z-[9999]" onClick={(e) => e.stopPropagation()}>
				<div className="flex items-center justify-between mb-4">
					<h2 className="text-lg font-semibold text-gray-800">SQL 쿼리 입력</h2>
					<button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:bg-gray-100 transition-colors">
						<FontAwesomeIcon icon={faClose} />
					</button>
				</div>
				<textarea
					value={sqlInput}
					onChange={(e) => setSqlInput(e.target.value)}
					placeholder="SQL 쿼리를 입력하세요..."
					className="w-full h-64 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none font-mono text-sm"
				/>
				<div className="flex justify-end gap-3 mt-4">
					<select
						value={dbType}
						onChange={(e) => setDbType(e.target.value as "postgresql" | "mysql")}
						className="border border-gray-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
						<option value="postgresql">PostgreSQL</option>
						<option value="mysql">MySQL</option>
						<option value="mysql">mariaDB</option>
					</select>

					<button
						onClick={() => setIsModalOpen(false)}
						className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
						취소
					</button>
					<button onClick={handleSubmit} className="px-4 py-2 text-white bg-blue-500 rounded-lg hover:bg-blue-600 transition-colors">
						실행
					</button>
				</div>
			</div>
		</div>,
		document.body
	);
};

export default SQLModal;
