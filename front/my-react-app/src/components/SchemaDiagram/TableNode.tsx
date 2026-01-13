import { Handle, Position } from "reactflow";
import type { TableModel, TableSchemaResponse } from "../../types/db";

interface Props {
	name: string;
	schema: TableModel;
	mode: "physical" | "logical";
	onSchemaChange?: (updatedNodes?: TableSchemaResponse) => void;
}

export default function TableNode({ name, schema, mode, onSchemaChange }: Props) {
	console.log(schema, mode);

	const editColumnComment = (colName: string, newComment: string) => {
		if (!onSchemaChange) return;
		const updatedSchema: TableModel = {
			physical: schema.physical,
			logical: schema.logical.map((col) => (col.name === colName ? { ...col, comment: newComment } : col)),
		};

		console.log("Updated Schema:", updatedSchema);
		onSchemaChange({ ...{ [name]: updatedSchema } });
	};

	const editTableComment = (newComment: string) => {
		if (!onSchemaChange) return;
		const updatedSchema: TableModel = {
			physical: schema.physical,
			logical: schema.logical.map((col) => ({ ...col, table_comment: newComment })),
		};
		console.log("Updated Schema:", updatedSchema);
		onSchemaChange({ ...{ [name]: updatedSchema } });
	};

	return (
		<>
			{/* Physical Model */}
			{mode === "physical" && (
				<>
					<h3 className="text-sm font-bold text-gray-800 truncate p-1">{name}</h3>
					<div className="border-t border-gray-200 bg-gray-50 overflow-visible">
						<div className="overflow-visible">
							<div className="w-full text-[10px]">
								{/* Header */}
								<div className="flex bg-gray-200 text-gray-700">
									<div className="px-1 py-0.5 text-left font-semibold min-w-[80px] flex-1">Name</div>
									<div className="px-1 py-0.5 text-left font-semibold w-20">Type</div>
									<div className="px-1 py-0.5 text-center font-semibold w-6">PK</div>
									<div className="px-1 py-0.5 text-center font-semibold w-6">FK</div>
									<div className="px-1 py-0.5 text-center font-semibold w-6">AI</div>
									<div className="px-1 py-0.5 text-center font-semibold w-7">Null</div>
								</div>
								{/* Body */}
								<div className="bg-white">
									{schema.physical.map((col) => (
										<div
											key={col.name}
											className={`flex border-b border-gray-100 relative ${
												col.pk
													? "font-semibold bg-yellow-50 hover:bg-yellow-100"
													: col.fk
													? "font-semibold bg-green-50 hover:bg-green-100"
													: "hover:bg-blue-50"
											}`}>
											{/* 좌측 handles */}
											{col.pk && (
												<Handle
													type="target"
													position={Position.Left}
													id={`${col.name}-left-target`}
													className="!invisible !h-full !bg-gray-900 !rounded-none !border-0 !top-0 !-left-[2px] !transform-none"
												/>
											)}
											{col.fk && (
												<Handle
													type="source"
													position={Position.Left}
													id={`${col.name}-left-source`}
													className="!invisible !h-full !bg-gray-900 !rounded-none !border-0 !top-0 !-left-[1px] !transform-none"
												/>
											)}

											<div className="px-1 py-0.5 text-gray-800 truncate min-w-[80px] flex-1">{col.name}</div>
											<div className="px-1 py-0.5 text-gray-600 truncate w-20">{col.type}</div>
											<div className="px-1 py-0.5 text-center w-6">{col.pk ? "✔" : ""}</div>
											<div className="px-1 py-0.5 text-center w-6">{col.fk ? "✔" : ""}</div>
											<div className="px-1 py-0.5 text-center w-6">{col.ai ? "✔" : ""}</div>
											<div className="px-1 py-0.5 text-center w-7">{col.nullable ? "✔" : ""}</div>

											{/* 우측 handles */}
											{col.pk && (
												<Handle
													type="target"
													position={Position.Right}
													id={`${col.name}-right-target`}
													className="!invisible !h-full !bg-gray-900 !rounded-none !border-0 !top-0 !-right-[2px] !transform-none"
												/>
											)}
											{col.fk && (
												<Handle
													type="source"
													position={Position.Right}
													id={`${col.name}-right-source`}
													className="!invisible !h-full !bg-gray-900 !rounded-none !border-0 !top-0 !-right-[1px] !transform-none"
												/>
											)}
										</div>
									))}
								</div>
							</div>
						</div>
					</div>
				</>
			)}

			{/* Logical Model */}
			{mode === "logical" && (
				<>
					<h3 className="text-sm font-bold text-gray-800 truncate p-1">
						<input
							className="w-[85%] border border-transparent hover:border-gray-500 nodrag"
							defaultValue={schema.logical[0]?.table_comment || "N/A"}
							onKeyDown={(e) => {
								if (e.key === "Enter") {
									e.currentTarget.blur();
								}
							}}
							onChange={(e) => {
								editTableComment(e.currentTarget.value);
							}}></input>
					</h3>
					<div className="border-t border-gray-200 bg-gray-50 overflow-visible">
						<div className="overflow-visible">
							<div className="w-full text-[10px]">
								{/* Header */}
								<div className="flex bg-gray-200 text-gray-700">
									{/* <div className="px-1 py-0.5 text-left font-semibold">Name</div> */}
									<div className="px-1 py-0.5 text-left font-semibold flex-1">Name</div>
									<div className="px-1 py-0.5 text-center font-semibold w-6">PK</div>
									<div className="px-1 py-0.5 text-center font-semibold w-6">FK</div>
								</div>
								{/* Body */}
								<div className="bg-white">
									{schema.logical.map((col) => (
										<div
											key={col.name}
											className={`flex border-b border-gray-100 relative ${
												col.pk
													? "font-semibold bg-yellow-50 hover:bg-yellow-100"
													: col.fk
													? "font-semibold bg-green-50 hover:bg-green-100"
													: "hover:bg-blue-50"
											}`}>
											{/* 좌측 handles */}
											{col.pk && (
												<Handle
													type="target"
													position={Position.Left}
													id={`${col.name}-left-target`}
													className="!invisible !h-full !bg-gray-900 !rounded-none !border-0 !top-0 !-left-[2px] !transform-none"
												/>
											)}
											{col.fk && (
												<Handle
													type="source"
													position={Position.Left}
													id={`${col.name}-left-source`}
													className="!invisible !h-full !bg-gray-900 !rounded-none !border-0 !top-0 !-left-[1px] !transform-none"
												/>
											)}

											{/* <div className="px-1 py-0.5 font-medium text-gray-800 truncate min-w-[80px]">{col.name}</div> */}
											<div className="px-1 py-0.5 text-gray-600 truncate min-w-[100px] flex-1 flex">
												<input
													className="border border-transparent hover:border-gray-300 w-full nodrag"
													defaultValue={col.comment}
													onKeyDown={(e) => {
														if (e.key === "Enter") {
															e.currentTarget.blur();
														}
													}}
													onChange={(e) => {
														editColumnComment(col.name, e.currentTarget.value);
													}}></input>
											</div>
											<div className="px-1 py-0.5 text-center w-6">{col.pk ? "🔑" : ""}</div>
											<div className="px-1 py-0.5 text-center w-6">{col.fk ? "🔗" : ""}</div>

											{/* 우측 handles */}
											{col.pk && (
												<Handle
													type="target"
													position={Position.Right}
													id={`${col.name}-right-target`}
													className="!invisible !h-full !bg-gray-900 !rounded-none !border-0 !top-0 !-right-[2px] !transform-none"
												/>
											)}
											{col.fk && (
												<Handle
													type="source"
													position={Position.Right}
													id={`${col.name}-right-source`}
													className="!invisible !h-full !bg-gray-900 !rounded-none !border-0 !top-0 !-right-[1px] !transform-none"
												/>
											)}
										</div>
									))}
								</div>
							</div>
						</div>
					</div>
				</>
			)}
		</>
	);
}
