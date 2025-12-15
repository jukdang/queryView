import { useState } from "react";
import ToggleSwitch from "./toggleSwitch";

interface Props {
	tables: string[];
	tables_kr: string[];
	selected: string[];
	onChange: (table: string) => void;
}

export default function TableList({ tables, tables_kr, selected, onChange }: Props) {
	const [toggleLanguage, setToggleLanguage] = useState(false);

	return (
		<div className="bg-white p-6 w-full">
			<div className="flex justify-between">
				<h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
					<span className="text-green-600">📊</span>
					Tables
				</h2>
				<div className="flex">
					<ToggleSwitch toggle={toggleLanguage} setToggle={setToggleLanguage} />
					<span className="ml-2 w-14 text-sm font-medium text-gray-700 flex items-center justify-center">
						{toggleLanguage ? "English" : "한국어"}
					</span>
				</div>
			</div>

			<div className="flex flex-wrap gap-2 max-h-96 overflow-y-auto pr-2">
				{tables.map((t, index) => (
					<label
						key={t}
						className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-gray-50 cursor-pointer transition-colors duration-150 border border-gray-200 hover:border-blue-300">
						<input
							type="checkbox"
							checked={selected.includes(t)}
							onChange={() => onChange(t)}
							className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
						/>
						<span className="text-sm font-medium text-gray-700 whitespace-nowrap">{toggleLanguage ? t : tables_kr[index] ?? t}</span>
					</label>
				))}
			</div>
		</div>
	);
}
