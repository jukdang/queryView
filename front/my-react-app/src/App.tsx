import { faAngleDown, faAngleUp } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useRef, useState } from "react";
import { ReactFlowProvider } from "reactflow";
import DbConnectionForm from "./components/DbConnectionForm";
import FloatingBar from "./components/floatingBar";
import SchemaDiagram from "./components/SchemaDiagram/SchemaDiagram";
import SnapShots from "./components/SnapShots";
import TableList from "./components/TableList";
import type { DbInfo, TableSchemaResponse } from "./types/db";

interface Snapshot {
	snapshot_id: string;
	name: string;
	selected_tables: string[];
	schemas: TableSchemaResponse;
	nodeInfos: object;
	mode: string;
}

export default function App() {
	const [dbInfo, setDbInfo] = useState<DbInfo | null>(null);
	const [tables, setTables] = useState<string[]>([]);
	const [tables_kr, setTablesKr] = useState<string[]>([]);
	const [selectedTables, setSelectedTables] = useState<string[]>([]);
	const [schemas, setSchemas] = useState<TableSchemaResponse>({});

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

	const fetchTables = async (info: DbInfo) => {
		const res = await fetch("http://localhost:8000/tables", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(info),
		});

		const tables: { tables_en: string; tables_kr: string }[] = await res.json();

		setTables(tables.map((t) => t.tables_en));
		setTablesKr(tables.map((t) => t.tables_kr));
		setDbInfo(info);
	};

	const fetchSchemas = async (selected: string[]) => {
		const res = await fetch("http://localhost:8000/table-schema", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				...dbInfo,
				table_names: selected,
			}),
		});

		return await res.json();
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
	const handleNodesChange = (newNodesInfo: object, mode: string) => {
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

	const [open, setOpen] = useState(true);
	const [toggleControl, setToggleControl] = useState<boolean>(false);

	return (
		<div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 relative">
			<div className="container mx-auto px-4 py-8">
				<h1 className="text-4xl font-bold text-gray-800 mb-8">Database Schema Viewer</h1>

				{/* flex dir col */}
				<div className="flex flex-col">
					<div className="bg-white mb-6 rounded-lg shadow-lg">
						{/* toggle bar */}
						<div
							className={`relative flex justify-between text-gray-800 px-4 py-2 cursor-pointer mb-2 z-1000 rounded-t-lg shadow-md hover:bg-white transition-colors duration-200
							`}
							onClick={() => setOpen((o) => !o)}>
							<h3 className="text-2xl font-bold">⚙️ Settings</h3>
							<div className="flex items-center">
								<FontAwesomeIcon icon={open ? faAngleDown : faAngleUp} />
							</div>
						</div>

						<div
							className={`pl-2 pr-2 transition-all duration-300 ${
								open ? "max-h-[600px]" : "max-h-0"
							} overflow-hidden transform translate-y-[-15px]`}>
							<div className="flex flex-row mb-2 gap-6">
								<div className="flex-1">
									<DbConnectionForm onSubmit={fetchTables} />
								</div>
								<div className="flex-1">
									<TableList tables={tables} tables_kr={tables_kr} selected={selectedTables} onChange={toggleTable} />
								</div>
							</div>
						</div>

						<SnapShots
							snapshots={snapshots}
							activeSnapshotId={activeSnapshotId}
							onSnapshotChange={handleSnapshotChange}
							onAddSnapshot={handleAddSnapshot}
							onDeleteSnapshot={handleDeleteSnapshot}
							onRenameSnapshot={handleRenameSnapshot}
						/>
					</div>
				</div>
			</div>

			<ReactFlowProvider>
				<div className="lg:col-span-3">
					<SchemaDiagram
						schemas={schemas}
						nodeInfos={snapshots.find((s) => s.snapshot_id === activeSnapshotId)?.nodeInfos || {}}
						toggleControl={toggleControl}
						dbInfo={dbInfo}
						selectedTables={selectedTables}
						onNodesChange={handleNodesChange}
					/>
				</div>

				<FloatingBar setToggleControl={setToggleControl} />
			</ReactFlowProvider>
		</div>
	);
}
