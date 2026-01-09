import { useRef, useState } from "react";
import { ReactFlowProvider } from "reactflow";
import FloatingBar from "./components/floatingBar";
import SchemaDiagram from "./components/SchemaDiagram/SchemaDiagram";
import Sidebar from "./layout/Sidebar";
import type { DbInfo, TableSchemaResponse } from "./types/db";

interface Snapshot {
	snapshot_id: string;
	name: string;
	selected_tables: string[];
	schemas: TableSchemaResponse;
	nodeInfos: Record<string, { position: { x: number; y: number } }>;
	mode: "physical" | "logical";
}

export default function App() {
	const [dbInfo, setDbInfo] = useState<DbInfo | null>(null);
	const [tables, setTables] = useState<string[]>([]);
	const [tables_kr, setTablesKr] = useState<string[]>([]);
	const [selectedTables, setSelectedTables] = useState<string[]>([]);
	const [schemas, setSchemas] = useState<TableSchemaResponse>({});
	const [schemasMem, setSchemasMem] = useState<TableSchemaResponse>({});

	// 스냅샷 상태 관리
	const [snapshots, setSnapshots] = useState<Snapshot[]>([
		{
			snapshot_id: "default",
			name: "기본 스냅샷",
			selected_tables: [],
			schemas: {},
			nodeInfos: {},
			mode: "physical",
		},
	]);
	const [activeSnapshotId, setActiveSnapshotId] = useState<string>("default");
	const isRestoringSnapshot = useRef(false);

	const [tableLoading, setTableLoading] = useState(false);
	const fetchTables = async (info: DbInfo) => {
		setTableLoading(true);
		const res = await fetch("http://localhost:8000/tables", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(info),
		});

		const tables: { tables_en: string; tables_kr: string }[] = await res.json();

		setTables(tables.map((t) => t.tables_en));
		setTablesKr(tables.map((t) => t.tables_kr));
		setDbInfo(info);
		setTableLoading(false);
	};

	const fetchSchemas = async (selected: string[]) => {
		const filteredSelected = selected.filter((table) => !Object.keys(schemasMem).includes(table));

		// 메모리에 있는 스키마 가져오기
		const cachedSchemas: TableSchemaResponse = {};
		selected.forEach((table) => {
			if (schemasMem[table]) {
				cachedSchemas[table] = schemasMem[table];
			}
		});

		// 새로 불러올 테이블이 없으면 캐시된 것만 반환
		if (filteredSelected.length === 0) {
			return cachedSchemas;
		}

		// 새로운 테이블만 API 호출
		const res = await fetch("http://localhost:8000/table-schema", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				...dbInfo,
				table_names: filteredSelected,
			}),
		});

		const newSchemas: TableSchemaResponse = await res.json();

		// 메모리에 새로 불러온 스키마 저장
		setSchemasMem((prev) => ({ ...prev, ...newSchemas }));

		// 캐시된 것과 새로 불러온 것 병합
		const mergedSchemas = { ...cachedSchemas, ...newSchemas };

		return mergedSchemas;
	};

	const addSchemaToMemory = (newSchemas: TableSchemaResponse, newTablesKr: string[], newTablesEn: string[]) => {
		setSchemasMem((prev) => ({ ...prev, ...newSchemas }));
		setTables((prev) => Array.from(new Set([...prev, ...newTablesEn])));
		setTablesKr((prev) => Array.from(new Set([...prev, ...newTablesKr])));
	};

	const toggleTable = (table: string) => {
		if (isRestoringSnapshot.current) return;

		let updated: string[] = [];
		if (selectedTables.includes(table)) {
			updated = selectedTables.filter((t) => t !== table);
			setSchemas((prev) => {
				const newSchemas = { ...prev };
				delete newSchemas[table];
				return newSchemas;
			});
		} else {
			updated = [...selectedTables, table];
			fetchSchemas([table]).then((newSchemas: TableSchemaResponse) => {
				setSchemas((prev) => ({ ...prev, ...newSchemas }));
			});
		}
		setSelectedTables(updated);
	};

	// 노드 변경 시 현재 스냅샷에 저장
	const handleNodesChange = (newNodesInfo: Record<string, { position: { x: number; y: number } }>, mode: "physical" | "logical") => {
		if (isRestoringSnapshot.current) return;

		setSnapshots((prev) =>
			prev.map((snapshot) =>
				snapshot.snapshot_id === activeSnapshotId
					? {
							...snapshot,
							selected_tables: selectedTables,
							schemas: schemas,
							nodeInfos: newNodesInfo,
							mode: mode,
					  }
					: snapshot
			)
		);
	};

	// 스냅샷 변경
	const handleSnapshotChange = (snapshotId: string) => {
		if (snapshotId === activeSnapshotId) return;

		const snapshot = snapshots.find((s) => s.snapshot_id === snapshotId);
		if (!snapshot) return;

		isRestoringSnapshot.current = true;

		setActiveSnapshotId(snapshotId);
		setSelectedTables(snapshot.selected_tables);
		setSchemas(snapshot.schemas);

		setTimeout(() => {
			isRestoringSnapshot.current = false;
		}, 200);
	};

	// 새 스냅샷 추가
	const handleAddSnapshot = () => {
		const newSnapshot: Snapshot = {
			snapshot_id: `snapshot_${Date.now()}`,
			name: `스냅샷 ${snapshots.length + 1}`,
			selected_tables: [],
			schemas: {},
			nodeInfos: {},
			mode: "physical",
		};

		setSnapshots((prev) => [...prev, newSnapshot]);
		setActiveSnapshotId(newSnapshot.snapshot_id);
		setSelectedTables([]);
		setSchemas({});
	};

	// 스냅샷 삭제
	const handleDeleteSnapshot = (snapshotId: string) => {
		if (snapshots.length <= 1) return;

		setSnapshots((prev) => prev.filter((s) => s.snapshot_id !== snapshotId));

		if (activeSnapshotId === snapshotId) {
			const remainingSnapshots = snapshots.filter((s) => s.snapshot_id !== snapshotId);
			if (remainingSnapshots.length > 0) {
				handleSnapshotChange(remainingSnapshots[0].snapshot_id);
			}
		}
	};

	// 스냅샷 이름 변경
	const handleRenameSnapshot = (snapshotId: string, newName: string) => {
		setSnapshots((prev) => prev.map((snapshot) => (snapshot.snapshot_id === snapshotId ? { ...snapshot, name: newName } : snapshot)));
	};

	// JSON 저장
	const handleSaveToFile = () => {
		const data = {
			dbInfo,
			snapshots,
			activeSnapshotId,
		};

		const jsonStr = JSON.stringify(data, null, 2);
		const blob = new Blob([jsonStr], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = `schema-viewer-${new Date().toISOString().slice(0, 10)}.json`;
		link.click();
		URL.revokeObjectURL(url);
	};

	// JSON 불러오기
	const handleLoadFromFile = (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		if (!file) return;

		const reader = new FileReader();
		reader.onload = (e) => {
			try {
				const data = JSON.parse(e.target?.result as string);

				if (data.dbInfo) setDbInfo(data.dbInfo);
				if (data.snapshots) {
					setSnapshots(data.snapshots);
					// 테이블 목록 재구성
					const allSelectedTables = new Set<string>();
					data.snapshots.forEach((snapshot: Snapshot) => {
						snapshot.selected_tables.forEach((table: string) => allSelectedTables.add(table));
					});
				}
				if (data.activeSnapshotId) {
					setActiveSnapshotId(data.activeSnapshotId);
					const activeSnapshot = data.snapshots.find((s: Snapshot) => s.snapshot_id === data.activeSnapshotId);
					if (activeSnapshot) {
						setSelectedTables(activeSnapshot.selected_tables);
						setSchemas(activeSnapshot.schemas);
					}
				}

				alert("프로젝트를 성공적으로 불러왔습니다!");
			} catch (error) {
				alert("파일을 읽는 중 오류가 발생했습니다.");
				console.error(error);
			}
		};
		reader.readAsText(file);

		// 같은 파일을 다시 선택할 수 있도록 리셋
		event.target.value = "";
	};

	const [toggleControl, setToggleControl] = useState<boolean>(false);

	return (
		<>
			<div className="flex flex-col h-screen border-t border-gray-300">
				<div className="w-full h-16 bg-white text-gray-800 font-semibold text-lg border-b border-gray-200 shrink-0">
					<div className="flex items-center h-full px-4">
						<h2 className="cursor-pointer hover:text-blue-600 transition-colors" onClick={() => (window.location.href = "/")}>
							Query View
						</h2>
					</div>
				</div>
				<div className="flex flex-1 min-h-0">
					<Sidebar
						fetchTables={fetchTables}
						tables={tables}
						tables_kr={tables_kr}
						selectedTables={selectedTables}
						toggleTable={toggleTable}
						snapshots={snapshots}
						activeSnapshotId={activeSnapshotId}
						onSnapshotChange={handleSnapshotChange}
						onAddSnapshot={handleAddSnapshot}
						onDeleteSnapshot={handleDeleteSnapshot}
						onRenameSnapshot={handleRenameSnapshot}
						handleSaveToFile={handleSaveToFile}
						handleLoadFromFile={handleLoadFromFile}
						tableLoading={tableLoading}
						addSchemaToMemory={addSchemaToMemory}
					/>
					<ReactFlowProvider>
						<div className="w-full h-full">
							<SchemaDiagram
								schemas={schemas}
								nodeInfos={snapshots.find((s) => s.snapshot_id === activeSnapshotId)?.nodeInfos || {}}
								toggleControl={toggleControl}
								initialMode={snapshots.find((s) => s.snapshot_id === activeSnapshotId)?.mode || "physical"}
								selectedTables={selectedTables}
								onNodesChange={handleNodesChange}
							/>
						</div>

						<FloatingBar setToggleControl={setToggleControl} />
					</ReactFlowProvider>
				</div>
			</div>
		</>
	);
}
