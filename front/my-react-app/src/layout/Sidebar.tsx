import { useState } from "react";
import styled from "styled-components";
import DbConnectionForm from "../components/DbConnectionForm";
import SnapShots from "../components/SnapShots";
import TableList from "../components/TableList";
import type { DbInfo } from "../types/db";

interface SidebarProps {
	fetchTables: (info: DbInfo) => void;
	tables: string[];
	tables_kr: string[];
	selectedTables: string[];
	toggleTable: (table: string) => void;
	snapshots: any[];
	activeSnapshotId: string;
	onSnapshotChange: (snapshotId: string) => void;
	onAddSnapshot: () => void;
	onDeleteSnapshot: (snapshotId: string) => void;
	onRenameSnapshot: (snapshotId: string, newName: string) => void;
	handleSaveToFile: () => void;
	handleLoadFromFile: (e?: React.ChangeEvent<HTMLInputElement>) => void;
	tableLoading: boolean;
	addSchemaToMemory: (newSchemas: Record<string, any>, newTablesKr: string[], newTablesEn: string[]) => void;
	dbInfo?: DbInfo;
}

const Sidebar = ({
	fetchTables,
	tables,
	tables_kr,
	selectedTables,
	toggleTable,
	snapshots,
	activeSnapshotId,
	onSnapshotChange,
	onAddSnapshot,
	onDeleteSnapshot,
	onRenameSnapshot,
	handleSaveToFile,
	handleLoadFromFile,
	tableLoading,
	addSchemaToMemory,
	dbInfo,
}: SidebarProps) => {
	const [snbOpen, setSnbOpen] = useState(true);
	const [dbConnectionOpen, setDbConnectionOpen] = useState(true);
	const [tableListOpen, setTableListOpen] = useState(true);
	const [snapshotsOpen, setSnapshotsOpen] = useState(true);

	return (
		<>
			<SnbStyle>
				<div className={`snb_wrap relative h-full  ${snbOpen ? "open w-72" : "close w-0"} transition-all duration-300 ease-in-out`}>
					<LRToggleButton open={snbOpen} onClick={() => setSnbOpen(!snbOpen)} />

					<div
						className={`snb scrollbar-hide transition-all duration-300 ease-in-out ${
							snbOpen ? "translate-x-0 opacity-100" : "-translate-x-72 opacity-0"
						}`}>
						{/* DB Connection Section */}
						<div className="snb_section">
							<div className="snb_section_header" onClick={() => setDbConnectionOpen(!dbConnectionOpen)}>
								<h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
									<span className="text-blue-600">🔌</span>
									DB Connection
								</h2>
								<UDToggleButton open={dbConnectionOpen} onClick={() => setDbConnectionOpen(!dbConnectionOpen)} />
							</div>
							<div
								className={`snb_section_content ${
									dbConnectionOpen ? "max-h-[1000px] opacity-100 py-4" : "max-h-0 opacity-0 py-0"
								} overflow-hidden transition-all duration-300`}>
								<DbConnectionForm onSubmit={fetchTables} tableLoading={tableLoading} dbInfo={dbInfo} />
							</div>
						</div>

						{/* Table List Section */}
						<div className="snb_section">
							<div className="snb_section_header" onClick={() => setTableListOpen(!tableListOpen)}>
								<h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
									<span className="text-green-600">📋</span>
									Table List
								</h2>
								<UDToggleButton open={tableListOpen} onClick={() => setTableListOpen(!tableListOpen)} />
							</div>
							<div
								className={`snb_section_content ${
									tableListOpen ? "max-h-[1000px] opacity-100 py-4" : "max-h-0 opacity-0 py-0"
								} overflow-hidden transition-all duration-300`}>
								<TableList
									tables={tables}
									tables_kr={tables_kr}
									selected={selectedTables}
									onChange={toggleTable}
									addSchemaToMemory={addSchemaToMemory}
								/>
							</div>
						</div>

						{/* Snapshots Section */}
						<div className="snb_section">
							<div className="snb_section_header" onClick={() => setSnapshotsOpen(!snapshotsOpen)}>
								<h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
									<span className="text-purple-600">📸</span>
									Snapshots
								</h2>
								<UDToggleButton open={snapshotsOpen} onClick={() => setSnapshotsOpen(!snapshotsOpen)} />
							</div>
							<div
								className={`snb_section_content ${
									snapshotsOpen ? "max-h-[1000px] opacity-100 py-4" : "max-h-0 opacity-0 py-0"
								} overflow-hidden transition-all duration-300`}>
								<SnapShots
									snapshots={snapshots}
									activeSnapshotId={activeSnapshotId}
									onSnapshotChange={onSnapshotChange}
									onAddSnapshot={onAddSnapshot}
									onDeleteSnapshot={onDeleteSnapshot}
									onRenameSnapshot={onRenameSnapshot}
									handleSaveToFile={handleSaveToFile}
									handleLoadFromFile={handleLoadFromFile}
								/>
							</div>
						</div>
					</div>
				</div>
			</SnbStyle>
		</>
	);
};

const LRToggleButton = ({ open, onClick }: { open: boolean; onClick: () => void }) => {
	return (
		<button
			type="button"
			className={`absolute top-5 ${open ? "left-72" : "left-0"} z-50 snb_hinged_btn flex items-center justify-center 
      border-b border-r border-t border-[#ddd] rounded-bl-[3px] rounded-br-[3px] cursor-pointer bg-white
      transition-all duration-300 ease-in-out w-8 h-8 shadow-md hover:bg-gray-50`}
			onClick={onClick}>
			<span className={`transform transition-transform duration-200 ease-in-out ${open ? "rotate-180" : "rotate-0"}`}>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 20 20"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.6"
					strokeLinecap="round"
					strokeLinejoin="round"
					className="w-4 h-4"
					aria-hidden="true">
					<path d="M8 6 l4 4 -4 4" />
				</svg>
			</span>
		</button>
	);
};

const UDToggleButton = ({ open, onClick }: { open: boolean; onClick: (e: React.MouseEvent) => void }) => {
	return (
		<button
			type="button"
			className="flex items-center justify-center w-6 h-6 hover:text-blue-600 flex-shrink-0"
			onClick={(e) => {
				e.stopPropagation();
				onClick(e);
			}}>
			<span className={`transform transition-transform duration-200 ease-in-out ${open ? "rotate-0" : "rotate-180"}`}>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 20 20"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.6"
					strokeLinecap="round"
					strokeLinejoin="round"
					className="w-4 h-4"
					aria-hidden="true">
					<path d="M6 8 l4 4 4 -4" />
				</svg>
			</span>
		</button>
	);
};

const SnbStyle = styled.div`
	/* snb */
	.snb {
		position: relative;
		background: #fff;
		border-right: 1px solid #e5e7eb;
		height: 100%;
		overflow-y: auto;
		display: flex;
		flex-direction: column;
	}

	.snb_section {
		border-bottom: 1px solid #e5e7eb;
	}

	.snb_section_header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		cursor: pointer;
		background: #ffffff;
		border-radius: 8px;
		transition: background-color 0.2s;
		padding: 12px 16px;
	}

	.snb_section_header:hover {
		background: #f9fafb;
	}

	.snb_section_content {
		padding: 0 16px;
		transition: max-height 0.3s ease-in-out, opacity 0.3s ease-in-out, padding 0.3s ease-in-out;
	}

	.snb_section_content.max-h-96 {
		padding: 16px;
	}

	.snb_wrap.in .snb_hinged_btn {
		transform: translateX(-280px);
	}
	*/ #snb_hinged_btn {
		transform: translateX(0px);
		transition: transform 0.3s;
	}
	.snb_hinged_btn {
		width: 32px;
		height: 32px;
		background: #fff;
	}
	.snb_hinged_btn:hover {
		color: #387ac3;
		background: #f7fafc;
	}

	.snb_hide .snb_menu {
		height: calc(100% - 58px);
	}
	.snb_hide .snb_intro {
		display: none;
	}
	.snb_hide .snb_intro_tit {
		display: block;
		color: #777;
	}
	.snb_hide .snb_intro_tit i {
		margin-right: 5px;
		color: #aaa;
	}

	.snb_menu {
		overflow: auto;
		height: calc(100% - 316px);
	}
	.snb_menu a {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 5px;
		padding: 10px 12px;
		color: #555;
		font-size: 15px;
	}
	.snb_menu a:hover {
		color: #000;
	}
	.snb_menu a.on {
		color: #0852c0;
		background: #f0f3fa;
		border-radius: 5px;
		font-weight: 500;
	}
	.snb_menu a i {
		color: #777;
		opacity: 0;
	}
	.snb_menu a:hover i {
		color: #ccc;
		opacity: 1;
	}
	.snb_menu a.on i {
		color: #7fa6e1;
		opacity: 1;
	}

	.snb_intro_wrap {
		position: relative;
		overflow: auto;
		max-height: 310px;
		padding: 16px;
		background: #f7f7f7;
		border-radius: 5px;
		font-size: 14px;
	}
	/* .snb_intro_wrap { position: relative; overflow: auto; max-height: 310px; padding: 16px; background: #f7f7f7; border-radius: 5px; font-size: 14px; } */

	.snb_intro {
		text-align: center;
	}

	.snb_intro_tit {
		display: none;
	}

	.snb_intro figure {
		overflow: hidden;
		width: 60px;
		height: 60px;
		margin: 0 auto 10px;
		background: #fff;
		border-radius: 50%;
	}
	.snb_intro figure img {
		width: 60px;
		height: 60px;
		object-fit: cover;
	}

	.snb_intro > div {
		margin-bottom: 8px;
		font-size: 15px;
	}
	.snb_intro > div p i {
		color: #777;
	}
	.snb_intro > div p b {
		font-weight: 600;
	}
	.snb_intro > div em {
		color: #3b67c0;
		font-weight: 600;
	}

	.snb_intro > p {
		color: #777;
	}

	.snb_intro > span {
		display: inline-block;
		margin-top: 16px;
		margin-bottom: 10px;
	}
	.snb_intro > span em {
		display: inline-block;
		margin-bottom: 2px;
		color: #777;
	}

	.snb_intro > ul {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 6px;
	}
	.snb_intro > ul li a {
		padding: 2px 6px;
		color: #777;
		background: #fff;
		border: 1px solid #ddd;
		border-radius: 3px;
	}
	.snb_intro > ul li a i {
		margin-right: 4px;
		color: #aaa;
		font-size: 12px;
	}
	.snb_intro > ul li a:hover,
	.snb_intro > ul li a:hover i {
		color: #0852c0;
	}

	/* Tablet */
	@media screen and (max-width: 839px) {
		/* snb */
		#snb {
			height: calc(100% - 54px);
			padding: 16px;
		}
		.snb_hinged_btn {
			top: 65px;
			width: 24px;
			height: 24px;
		}
		.snb_menu {
			height: calc(100% - 284px);
		}
		.snb_intro_wrap {
			max-height: 274px;
			padding: 10px 12px;
		}
		.snb_intro figure,
		.snb_intro figure img {
			width: 50px;
			height: 50px;
		}
		.snb_intro > p {
			margin-bottom: 10px;
		}
		.snb_intro > ul li a {
			font-size: 13px;
		}
	}
`;
export default Sidebar;
