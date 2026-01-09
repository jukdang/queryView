import { faPlus } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useState } from "react";
import styled from "styled-components";
import SQLModal from "./SQLModal";

interface Props {
	tables: string[];
	tables_kr: string[];
	selected: string[];
	onChange: (table: string) => void;
	tableLoading?: boolean;
	addSchemaToMemory: (newSchemas: Record<string, any>, newTablesKr: string[], newTablesEn: string[]) => void;
}

const TableList = ({ tables, tables_kr, selected, onChange, tableLoading, addSchemaToMemory }: Props) => {
	const [toggleLanguage, setToggleLanguage] = useState(false);
	const [isModalOpen, setIsModalOpen] = useState(false);
	return (
		<>
			<div className="bg-white p-2 w-full pb-4">
				<div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-200">
					<div className="flex items-center gap-2">
						<span className="text-sm font-semibold text-gray-700">테이블 목록</span>
						<button
							onClick={() => setIsModalOpen(true)}
							className="flex items-center justify-center w-4 h-4 rounded bg-blue-500 hover:bg-blue-600 text-white transition-colors duration-200"
							title="추가">
							<FontAwesomeIcon className="!w-3 !h-3" icon={faPlus} />
						</button>
					</div>

					<button
						onClick={() => setToggleLanguage(!toggleLanguage)}
						className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-gray-100 hover:bg-gray-200 transition-colors duration-200">
						<span className={`text-xs font-medium ${!toggleLanguage ? "text-blue-600" : "text-gray-500"}`}>한글</span>
						<div className="relative w-10 h-5 bg-gray-300 rounded-full transition-colors duration-200">
							<div
								className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow-md transition-transform duration-200 ${
									toggleLanguage ? "translate-x-5" : "translate-x-0"
								}`}
							/>
						</div>
						<span className={`text-xs font-medium ${toggleLanguage ? "text-blue-600" : "text-gray-500"}`}>EN</span>
					</button>
				</div>

				{!tableLoading && tables.length !== 0 && (
					<div className="max-h-120 overflow-y-auto border border-gray-200">
						{tables.map((t, index) => (
							<label
								key={t}
								className="flex items-center gap-2 px-2 py-1 hover:bg-gray-50 cursor-pointer transition-colors duration-150 border-b border-gray-200 hover:border-blue-300"
								title={toggleLanguage ? t : tables_kr[index] ?? t}>
								<input
									type="checkbox"
									checked={selected.includes(t)}
									onChange={() => onChange(t)}
									className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
								/>
								<span className="text-xs font-medium overflow-hidden text-gray-700 whitespace-nowrap text-ellipsis">
									{toggleLanguage ? t : tables_kr[index] ?? t}
								</span>
							</label>
						))}
					</div>
				)}
				{!tableLoading && tables.length === 0 && (
					<div className="text-center text-sm text-gray-500 mt-2">
						데이터베이스에
						<br />
						연결된 테이블이 없습니다.
					</div>
				)}
				{tableLoading && (
					<div className="text-center text-sm text-gray-500 mt-2">
						<span>
							데이터를 불러오는 중입니다
							<LoadingDotsStyle />
						</span>
					</div>
				)}
			</div>

			{/* SQL 입력 모달 */}
			{isModalOpen && <SQLModal setIsModalOpen={setIsModalOpen} addSchemaToMemory={addSchemaToMemory} />}
		</>
	);
};

const LoadingDotsStyle = styled.span`
	&::after {
		display: inline;
		content: "";
		animation: loadingDots 1.5s steps(3, end) infinite;
	}

	@keyframes loadingDots {
		0% {
			content: "";
		}
		25% {
			content: ".";
		}
		50% {
			content: "..";
		}
		80% {
			content: "...";
		}
	}
`;

export default TableList;
