import { useEffect, useRef, useState } from "react";
import ReactFlow, { Controls, useNodesState, useReactFlow } from "reactflow";
import "reactflow/dist/style.css";
import ResizableNodeSelected from "./ResizableNodeSelected";
import TableNode from "./TableNode";

import type { TableSchemaResponse } from "../../types/db";

interface Props {
	schemas: TableSchemaResponse;
	toggleControl: boolean;
	dbInfo: any;
	selectedTables: string[];
}

const nodeTypes = {
	ResizableNodeSelected,
};

export default function SchemaDiagram({ schemas, toggleControl }: Props) {
	const [mode, setMode] = useState<"physical" | "logical">("physical");
	const { fitView } = useReactFlow();
	const prevNodeCountRef = useRef(0);

	const defaultViewport = { x: 0, y: 0, zoom: 1.5 };
	const [nodes, setNodes, onNodesChange] = useNodesState([]);

	// 스키마 변경 시 기본 노드 생성 (스냅샷 데이터가 없을 때)
	useEffect(() => {
		const newNodes = Object.entries(schemas).map(([tableName, schema], idx) => ({
			id: tableName,
			position: { x: idx * 320, y: 100 },
			data: { label: <TableNode name={tableName} schema={schema} mode={mode} /> },
			type: "ResizableNodeSelected",
			draggable: true,
			resizing: true,
		}));
		setNodes(newNodes);

		// 노드 개수가 증가했을 때 (새 노드 추가)
		if (newNodes.length > prevNodeCountRef.current && newNodes.length > 0) {
			setTimeout(() => {
				fitView({ padding: 0.2, duration: 300 });
			}, 100);
		}
		prevNodeCountRef.current = newNodes.length;
	}, [schemas, mode]);

	// const edges: Edge[] = useMemo(() => {
	// 	const e: Edge[] = [];

	// 	Object.entries(schemas).forEach(([tableName, schema]) => {
	// 		schema.foreign_keys.forEach((fk) => {
	// 			e.push({
	// 				id: `${tableName}-${fk.referred_table}`,
	// 				source: tableName,
	// 				target: fk.referred_table,
	// 			});
	// 		});
	// 	});

	// 	return e;
	// }, [schemas]);

	return (
		<div className="bg-white rounded-lg shadow-lg p-4 h-screen">
			<div className="flex items-center justify-between mb-4">
				<h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
					<span className="text-purple-600">🗺️</span>
					Schema Diagram
				</h2>
				<div className="flex gap-2">
					<button
						onClick={() => setMode("physical")}
						className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
							mode === "physical" ? "bg-blue-600 text-white shadow-md" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
						}`}>
						Physical Model
					</button>
					<button
						onClick={() => setMode("logical")}
						className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
							mode === "logical" ? "bg-blue-600 text-white shadow-md" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
						}`}>
						Logical Model
					</button>
				</div>
			</div>
			<div className="w-full h-[calc(100%-4rem)] border border-gray-200 rounded-md">
				<ReactFlow
					nodes={nodes}
					onNodesChange={onNodesChange}
					nodeTypes={nodeTypes}
					proOptions={{ hideAttribution: true }}
					defaultViewport={defaultViewport}
					fitView>
					{toggleControl && <Controls />}
				</ReactFlow>
			</div>
		</div>
	);
}
