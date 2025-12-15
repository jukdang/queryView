import ReactFlow from "reactflow";
import "reactflow/dist/style.css";

interface Column {
	name: string;
	type: string;
}

interface Table {
	name: string;
	columns: Column[];
}

interface SchemaDiagramProps {
	tables: Table[];
}

interface TableNodeProps {
	table: Table;
}

export default function SchemaDiagram({ tables }: SchemaDiagramProps) {
	const nodes = tables.map((t, i) => ({
		id: t.name,
		type: "default",
		position: { x: i * 250, y: 100 },
		data: { label: <TableNode table={t} /> },
	}));

	const edges: never[] = [];

	return (
		<div style={{ width: "100%", height: "800px" }}>
			<ReactFlow nodes={nodes} edges={edges} />
		</div>
	);
}

function TableNode({ table }: TableNodeProps) {
	return (
		<div style={{ padding: 10, border: "1px solid gray", borderRadius: 8 }}>
			<strong>{table.name}</strong>
			<ul>
				{table.columns.map((col) => (
					<li key={col.name}>
						{col.name} ({col.type})
					</li>
				))}
			</ul>
		</div>
	);
}
