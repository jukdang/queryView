import { faAngleDown, faAngleUp } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useState } from "react";
import { ReactFlowProvider } from "reactflow";
import DbConnectionForm from "./components/DbConnectionForm";
import FloatingBar from "./components/floatingBar";
import SchemaDiagram from "./components/SchemaDiagram/SchemaDiagram";
import TableList from "./components/TableList";
import type { DbInfo, TableSchemaResponse } from "./types/db";

interface Snapshot {
	snapshot_id: string;
	name: string;
	selected_tables: string[];
	mode: string;
	viewport: any;
	nodes: any[];
}

export default function App() {
	const [dbInfo, setDbInfo] = useState<DbInfo | null>(null);
	const [tables, setTables] = useState<string[]>([]);
	const [tables_kr, setTablesKr] = useState<string[]>([]);
	const [selectedTables, setSelectedTables] = useState<string[]>([]);
	const [schemas, setSchemas] = useState<TableSchemaResponse>({});

	// 스냅샷 관리
	const [projectId, setProjectId] = useState<string | null>(null);
	const [projectName, setProjectName] = useState<string>("Untitled Project");
	const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
	const [activeSnapshotId, setActiveSnapshotId] = useState<string>("");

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

		setSchemas(await res.json());
	};

	const toggleTable = (table: string) => {
		const updated = selectedTables.includes(table) ? selectedTables.filter((t) => t !== table) : [...selectedTables, table];

		setSelectedTables(updated);
		if (updated.length >= 0) fetchSchemas(updated);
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
					</div>
				</div>
			</div>

			<ReactFlowProvider>
				<div className="lg:col-span-3">
					<SchemaDiagram
						schemas={schemas}
						toggleControl={toggleControl}
						dbInfo={dbInfo}
						selectedTables={selectedTables}
					/>
				</div>

				<FloatingBar setToggleControl={setToggleControl} />
			</ReactFlowProvider>
		</div>
	);
}
