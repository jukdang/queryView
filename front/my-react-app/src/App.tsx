import { useEffect, useRef, useState } from "react";
import { Toaster, toast } from "react-hot-toast";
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
	const [dbInfo, setDbInfo] = useState<DbInfo | undefined>(undefined);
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
		try {
			const res = await fetch("http://localhost:8000/tables", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(info),
			});

			if (!res.ok) {
				throw new Error(`HTTP error! status: ${res.status}`);
			}

			const new_tables: { tables_en: string; tables_kr: string }[] = await res.json();

			setTables([...tables, ...new_tables.map((t) => t.tables_en).filter((t) => !tables.includes(t))]);
			setTablesKr([...tables_kr, ...new_tables.map((t) => t.tables_kr).filter((t) => !tables_kr.includes(t))]);
			setDbInfo(info);
		} catch (error) {
			console.error("테이블 목록을 불러오는 중 오류가 발생했습니다:", error);
			toast.error("테이블을 불러오는 데 실패했습니다.\n 연결 정보를 확인해주세요.");
		} finally {
			setTableLoading(false);
		}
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

	useEffect(() => {
		if (isRestoringSnapshot.current) return;

		// 선택된 테이블이 변경될 때마다 현재 스냅샷에 저장
		setSnapshots((prev) =>
			prev.map((snapshot) =>
				snapshot.snapshot_id === activeSnapshotId
					? {
							...snapshot,
							selected_tables: selectedTables,
							schemas: schemas,
					  }
					: snapshot
			)
		);
	}, [selectedTables, schemas]);

	// 노드 변경 시 현재 스냅샷에 저장
	const handleNodesChange = (newNodesInfo: Record<string, { position: { x: number; y: number } }>, mode?: "physical" | "logical") => {
		if (isRestoringSnapshot.current) return;

		setSnapshots((prev) =>
			prev.map((snapshot) =>
				snapshot.snapshot_id === activeSnapshotId
					? {
							...snapshot,
							selected_tables: selectedTables,
							schemas: schemas,
							nodeInfos: newNodesInfo,
							mode: mode || snapshot.mode,
					  }
					: snapshot
			)
		);
	};

	const handleSchemaChange = (updatedNodes?: TableSchemaResponse) => {
		if (isRestoringSnapshot.current) return;

		if (updatedNodes) {
			// 현재 스냅샷에서 해당 테이블 스키마만 교체
			setSnapshots((prev) =>
				prev.map((snapshot) => {
					if (snapshot.snapshot_id === activeSnapshotId) {
						const newSchemas = { ...snapshot.schemas };
						Object.keys(updatedNodes).forEach((tableName) => {
							newSchemas[tableName] = updatedNodes[tableName];
						});
						return {
							...snapshot,
							schemas: newSchemas,
						};
					}
					return snapshot;
				})
			);
		}
	};

	// 스냅샷 변경
	const handleSnapshotChange = (snapshotId: string) => {
		if (snapshotId === activeSnapshotId) return;

		const snapshot = snapshots.find((s) => s.snapshot_id === snapshotId);
		if (!snapshot) return;

		isRestoringSnapshot.current = true;

		console.log("Restoring snapshot:", snapshot);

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
	const handleSaveToFile = async () => {
		const today = new Date().toISOString().slice(0, 10);
		const defaultFileName = `스냅샷-${today}`;

		const data = {
			dbInfo,
			snapshots,
			activeSnapshotId,
		};

		const jsonStr = JSON.stringify(data, null, 2);

		// Electron 환경 확인
		if ((window as any).electronAPI?.saveFile) {
			// Electron 환경
			const result = await (window as any).electronAPI.saveFile({
				defaultFileName: `${defaultFileName}.json`,
				content: jsonStr,
			});

			if (result.success) {
				toast.success("파일이 저장되었습니다!");
			} else if (!result.canceled) {
				toast.error("파일 저장에 실패했습니다.");
			}
		} else {
			// 웹 환경
			const fileName = prompt("파일 이름을 입력하세요:", defaultFileName);

			// 취소 버튼을 누른 경우
			if (fileName === null) {
				return;
			}

			// 빈 문자열인 경우 기본 이름 사용
			const finalFileName = fileName.trim() || defaultFileName;

			const blob = new Blob([jsonStr], { type: "application/json" });
			const url = URL.createObjectURL(blob);
			const link = document.createElement("a");
			link.href = url;
			link.download = `${finalFileName}.json`;
			link.click();
			URL.revokeObjectURL(url);
		}
	};

	// JSON 불러오기
	const handleLoadFromFile = async (event?: React.ChangeEvent<HTMLInputElement>) => {
		// Electron 환경 확인
		if ((window as any).electronAPI?.loadFile && !event) {
			// Electron 환경에서 직접 호출된 경우
			const result = await (window as any).electronAPI.loadFile();

			if (result.success && result.content) {
				try {
					const data = JSON.parse(result.content);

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

					toast.success("프로젝트를 성공적으로 불러왔습니다!");
				} catch (error) {
					toast.error("파일을 읽는 중 오류가 발생했습니다.");
					console.error(error);
				}
			} else if (!result.canceled) {
				toast.error("파일을 불러오는데 실패했습니다.");
			}
			return;
		}

		// 웹 환경
		if (!event) return;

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

				toast.success("프로젝트를 성공적으로 불러왔습니다!");
			} catch (error) {
				toast.error("파일을 읽는 중 오류가 발생했습니다.");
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
			<Toaster
				position="bottom-center"
				reverseOrder={false}
				toastOptions={{
					duration: 3000,
				}}
			/>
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
						dbInfo={dbInfo}
					/>
					<ReactFlowProvider>
						<div className="w-full h-full">
							<SchemaDiagram
								schemas={schemas}
								snapshotId={activeSnapshotId}
								nodeInfos={snapshots.find((s) => s.snapshot_id === activeSnapshotId)?.nodeInfos || {}}
								toggleControl={toggleControl}
								initialMode={snapshots.find((s) => s.snapshot_id === activeSnapshotId)?.mode || "physical"}
								selectedTables={selectedTables}
								onNodesChange={handleNodesChange}
								onSchemaChange={handleSchemaChange}
							/>
						</div>

						<FloatingBar
							setToggleControl={setToggleControl}
							onNodeChange={handleNodesChange}
							mode={snapshots.find((s) => s.snapshot_id === activeSnapshotId)?.mode}
							snapshotName={snapshots.find((s) => s.snapshot_id === activeSnapshotId)?.name}
						/>
					</ReactFlowProvider>
				</div>
			</div>
		</>
	);
}
