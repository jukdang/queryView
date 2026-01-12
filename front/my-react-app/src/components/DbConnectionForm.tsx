import { useEffect, useState } from "react";
import styled from "styled-components";
import type { DbInfo } from "../types/db";

interface Props {
	onSubmit: (info: DbInfo) => void;
	tableLoading?: boolean;
	dbInfo?: DbInfo;
}

export default function DbConnectionForm({ onSubmit, tableLoading, dbInfo }: Props) {
	const [form, setForm] = useState<DbInfo>({
		dialect: "", //"postgresql",
		host: "", //"121.180.117.237",
		port: "", //"5432",
		user: "", //"postgres",
		password: "", // "theimc#10!",
		database: "", // "JNTP_AI_2025",
	});

	useEffect(() => {
		if (dbInfo) {
			setForm(dbInfo);
		}
	}, [dbInfo]);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
		setForm({ ...form, [e.target.name]: e.target.value });
	};

	return (
		<div className="bg-white p-2">
			<div className="space-y-2">
				<div>
					<label className="block text-xs font-medium text-gray-700 mb-1">Dialect</label>
					<select
						name="dialect"
						value={form.dialect}
						onChange={handleChange}
						className="w-full px-2 py-1 border text-xs border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent">
						<option value="mysql+pymysql">MySQL</option>
						<option value="postgresql">PostgreSQL</option>
						<option value="mysql+pymysql">MariaDB</option>
					</select>
				</div>

				<div className="grid grid-cols-2 gap-2">
					<div>
						<label className="block text-xs font-medium text-gray-700 mb-1">Host</label>
						<input
							name="host"
							value={form.host}
							onChange={handleChange}
							className="w-full px-2 py-1 border text-xs border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
						/>
					</div>

					<div>
						<label className="block text-xs font-medium text-gray-700 mb-1">Port</label>
						<input
							name="port"
							value={form.port}
							onChange={handleChange}
							className="w-full px-2 py-1 border text-xs border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
						/>
					</div>
				</div>

				<div>
					<label className="block text-xs font-medium text-gray-700 mb-1">User</label>
					<input
						name="user"
						value={form.user}
						onChange={handleChange}
						className="w-full px-2 py-1 border text-xs border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
					/>
				</div>

				<div>
					<label className="block text-xs font-medium text-gray-700 mb-1">Password</label>
					<input
						name="password"
						type="password"
						value={form.password}
						onChange={handleChange}
						className="w-full px-2 py-1 border text-xs border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
					/>
				</div>

				<div>
					<label className="block text-xs font-medium text-gray-700 mb-1">Database</label>
					<input
						name="database"
						value={form.database}
						onChange={handleChange}
						className="w-full px-2 py-1 border text-xs border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
					/>
				</div>
			</div>

			<button
				onClick={() => onSubmit(form)}
				className={`w-full mt-4 bg-blue-600 hover:bg-blue-700 ${
					tableLoading ? "cursor-not-allowed opacity-80 bg-blue-700" : ""
				} text-sm text-white font-semibold py-2 px-3 rounded-md transition-colors duration-200 shadow-md hover:shadow-lg`}>
				{tableLoading ? (
					<>
						<span>Loading</span>
						<LoadingDotsStyle />
					</>
				) : (
					<span>Connect</span>
				)}
			</button>
		</div>
	);
}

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
