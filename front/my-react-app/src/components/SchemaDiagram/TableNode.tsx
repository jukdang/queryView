import type { TableModel } from "../../types/db";

interface Props {
	name: string;
	schema: TableModel;
	mode: "physical" | "logical";
}

export default function TableNode({ name, schema, mode }: Props) {
	console.log(schema, mode);
	return (
		<>
			{/* Physical Model */}
			{mode === "physical" && (
				<>
					<h3 className="text-sm font-bold text-gray-800 mb-2 truncate">{name}</h3>
					<div className="border border-gray-200 rounded p-2 bg-gray-50 ">
						<div className="overflow-x-auto">
							<table className="w-full text-[10px]">
								<thead>
									<tr className="bg-gray-200 text-gray-700">
										<th className="px-1 py-0.5 text-left font-semibold min-w-[80px]">Name</th>
										<th className="px-1 py-0.5 text-left font-semibold w-20">Type</th>
										<th className="px-1 py-0.5 text-center font-semibold w-6">PK</th>
										<th className="px-1 py-0.5 text-center font-semibold w-6">FK</th>
										<th className="px-1 py-0.5 text-center font-semibold w-6">AI</th>
										<th className="px-1 py-0.5 text-center font-semibold w-6">Null</th>
									</tr>
								</thead>
								<tbody className="bg-white">
									{schema.physical.map((col) => (
										<tr key={col.name} className="border-b border-gray-100 hover:bg-blue-50">
											<td className="px-1 py-0.5 font-medium text-gray-800 truncate">{col.name}</td>
											<td className="px-1 py-0.5 text-gray-600 truncate">{col.type}</td>
											<td className="px-1 py-0.5 text-center">{col.pk ? "✔" : ""}</td>
											<td className="px-1 py-0.5 text-center">{col.fk ? "✔" : ""}</td>
											<td className="px-1 py-0.5 text-center">{col.ai ? "✔" : ""}</td>
											<td className="px-1 py-0.5 text-center">{col.nullable ? "✔" : ""}</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</div>
				</>
			)}

			{/* Logical Model */}
			{mode === "logical" && (
				<>
					<h3 className="text-sm font-bold text-gray-800 mb-2 truncate">{schema.logical[0]?.table_comment || "N/A"}</h3>
					<div className="border border-gray-200 rounded p-2 bg-gray-50">
						<div className="overflow-x-auto">
							<table className="w-full text-[10px]">
								<thead>
									<tr className="bg-gray-200 text-gray-700">
										<th className="px-1 py-0.5 text-left font-semibold">Name</th>
										<th className="px-1 py-0.5 text-left font-semibold">Comment</th>
										<th className="px-1 py-0.5 text-center font-semibold w-6">PK</th>
										<th className="px-1 py-0.5 text-center font-semibold w-6">FK</th>
									</tr>
								</thead>
								<tbody className="bg-white">
									{schema.logical.map((col) => (
										<tr key={col.name} className="border-b border-gray-100 hover:bg-blue-50">
											<td className="px-1 py-0.5 font-medium text-gray-800 truncate min-w-[80px]">{col.name}</td>
											<td className="px-1 py-0.5 text-gray-600 truncate min-w-[100px]">{col.comment}</td>
											<td className="px-1 py-0.5 text-center">{col.pk ? "🔑" : ""}</td>
											<td className="px-1 py-0.5 text-center">{col.fk ? "🔗" : ""}</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</div>
				</>
			)}
		</>
	);
}
