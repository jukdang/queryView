import { useEffect, useState } from "react";
import ReactFlow, { Controls, MarkerType, useEdgesState, useNodesState, useReactFlow, type Edge } from "reactflow";
import "reactflow/dist/style.css";
import ResizableNodeSelected from "./ResizableNodeSelected";
import TableNode from "./TableNode";

import type { TableSchemaResponse } from "../../types/db";

interface Props {
	schemas: TableSchemaResponse;
	snapshotId: string;
	toggleControl: boolean;
	nodeInfos: Record<string, { position: { x: number; y: number } }>;
	selectedTables: string[];
	initialNodes?: object[];
	initialViewport?: object;
	initialMode: "physical" | "logical";
	onNodesChange?: (nodes: Record<string, { position: { x: number; y: number } }>, mode: "physical" | "logical") => void;
	onSchemaChange?: (updatedNodes?: TableSchemaResponse) => void;
}

const nodeTypes = {
	ResizableNodeSelected,
};

export default function SchemaDiagram({ schemas, snapshotId, toggleControl, nodeInfos, initialMode, onNodesChange, onSchemaChange }: Props) {
	const [mode, setMode] = useState<"physical" | "logical">("physical");
	const { fitView } = useReactFlow();

	const defaultViewport = { x: 0, y: 0, zoom: 1.5 };
	const [nodes, setNodes, onNodesChangeInternal] = useNodesState([]);
	const [edges, setEdges, onEdgesChange] = useEdgesState([]);

	const UUID = snapshotId;
	// 스키마 변경 시 기본 노드 생성 (스냅샷 데이터가 없을 때)
	useEffect(() => {
		console.log(UUID);
		const newNodes = Object.entries(schemas)
			.filter(([tableName]) => !nodes.some((node) => node.id === tableName + UUID))
			.map(([tableName, schema], idx) => {
				// 현재 노드들의 최대 x 좌표 찾기
				const maxX = nodes.length > 0 ? Math.max(...nodes.map((n) => n.position.x)) : 0;

				// 기존 노드 옆에 배치 (350px 간격)
				const startX = maxX + 350;

				return {
					id: tableName + UUID,
					position: nodeInfos[tableName + UUID]?.position || { x: startX + idx * 350, y: 100 },
					data: { label: <TableNode name={tableName} schema={schema} mode={mode} onSchemaChange={onSchemaChange} /> },
					type: "ResizableNodeSelected",
					draggable: true,
					resizing: true,
				};
			});

		//기존 노드들도 현재 mode로 data.label 업데이트
		const filteredNodes = nodes
			.filter((node) => Object.keys(schemas).includes(node.id.replace(UUID, "")))
			.map((node) => ({
				...node,
				data: {
					label: (
						<TableNode
							name={node.id.replace(UUID, "")}
							schema={schemas[node.id.replace(UUID, "")]}
							mode={mode}
							onSchemaChange={onSchemaChange}
						/>
					),
				},
			}));

		setNodes([...newNodes, ...filteredNodes]);

		// setNodes(newNodes);

		setTimeout(() => {
			fitView({ padding: 0.2, duration: 300 });
		}, 100);

		const newEdges: Edge[] = [];
		const edgeIdSet = new Set<string>();

		Object.entries(schemas).forEach(([tableName, schema]) => {
			const columns = mode === "physical" ? schema.physical : schema.logical;
			console.log(tableName, schema);

			columns.forEach((column) => {
				if (column.fk && column.fk_info) {
					const fk_info = column.fk_info;

					// 참조 테이블이 현재 schemas에 포함되어 있는지 확인
					if (fk_info && schemas[fk_info.referred_table]) {
						const edgeId = `${tableName}-${fk_info.referred_table}`;

						// 중복 edge 방지
						if (!edgeIdSet.has(edgeId)) {
							edgeIdSet.add(edgeId);
							newEdges.push({
								id: edgeId,
								source: tableName + UUID,
								target: fk_info.referred_table + UUID,
								sourceHandle: `${column.name}-right-source`,
								targetHandle: `${fk_info.referred_column}-left-target`,
								type: "smoothstep",
								animated: false,
								style: { stroke: "#6366f1", strokeWidth: 2 },
								markerEnd: {
									type: MarkerType.ArrowClosed,
									color: "#6366f1",
									width: 10,
									height: 10,
								},
							});
						}
					}
				}
			});
		});

		setEdges(newEdges);
	}, [schemas, mode]);

	// 노드 위치에 따라 edge 위치 재조정
	useEffect(() => {
		if (edges.length === 0 || nodes.length === 0) return;

		const updatedEdges = edges.map((edge) => {
			const sourceNode = nodes.find((n) => n.id === edge.source);
			const targetNode = nodes.find((n) => n.id === edge.target);

			if (!sourceNode || !targetNode) return edge;

			// source 노드가 target 노드보다 왼쪽에 있는지 확인
			const sourceIsLeft = sourceNode.position.x < targetNode.position.x;

			// 원래의 column name 추출 (edge.id 또는 sourceHandle/targetHandle에서)
			const sourceHandleName = edge.sourceHandle?.replace(/-left-source|-right-source/g, "") || "";
			const targetHandleName = edge.targetHandle?.replace(/-left-target|-right-target/g, "") || "";

			return {
				...edge,
				sourceHandle: sourceIsLeft ? `${sourceHandleName}-right-source` : `${sourceHandleName}-left-source`,
				targetHandle: sourceIsLeft ? `${targetHandleName}-left-target` : `${targetHandleName}-right-target`,
			};
		});

		// 변경사항이 있을 때만 업데이트
		const hasChanges = updatedEdges.some(
			(edge, idx) => edge.sourceHandle !== edges[idx].sourceHandle || edge.targetHandle !== edges[idx].targetHandle
		);

		if (hasChanges) {
			setEdges(updatedEdges);
		}
	}, [nodes, edges, onEdgesChange]);

	// 노드 position, data, 등 상태 저장 (mode 변경 시에만)
	useEffect(() => {
		if (onNodesChange && nodes.length > 0) {
			const newNodesInfo = nodes.reduce((acc: Record<string, { position: { x: number; y: number } }>, node) => {
				acc[node.id] = { position: node.position };
				return acc;
			}, {});
			onNodesChange(newNodesInfo, mode);
		}
	}, [mode]);

	// 노드 드래그가 끝났을 때 위치 저장
	const handleNodeDragStop = () => {
		if (onNodesChange) {
			const newNodesInfo = nodes.reduce((acc: Record<string, { position: { x: number; y: number } }>, node) => {
				acc[node.id] = { position: node.position };
				return acc;
			}, {});
			onNodesChange(newNodesInfo, mode);
		}
	};

	useEffect(() => {
		setMode(initialMode);
	}, [initialMode]);

	return (
		<div className="bg-white rounded-lg p-4 h-full">
			<div className="flex items-center justify-between mb-4">
				<h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2 pl-5">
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
			<div className="w-full h-[calc(100%-3rem)] border border-gray-200 rounded-md">
				<ReactFlow
					nodes={nodes}
					edges={edges}
					onNodesChange={onNodesChangeInternal}
					onEdgesChange={onEdgesChange}
					onNodeDragStop={handleNodeDragStop}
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
