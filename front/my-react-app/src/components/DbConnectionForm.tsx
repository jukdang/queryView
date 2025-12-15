import { useState } from "react";
import type { DbInfo } from "../types/db";

interface Props {
	onSubmit: (info: DbInfo) => void;
}

export default function DbConnectionForm({ onSubmit }: Props) {
	const [form, setForm] = useState<DbInfo>({
		dialect: "postgresql",
		host: "121.180.117.237",
		port: "5432",
		user: "postgres",
		password: "theimc#10!",
		database: "JNTP_AI_2025",
	});

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
		setForm({ ...form, [e.target.name]: e.target.value });
	};

	return (
		<div className="bg-white p-6">
			<h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
				<span className="text-blue-600">🔌</span>
				DB Connection
			</h2>

			<div className="space-y-4">
				<div>
					<label className="block text-sm font-medium text-gray-700 mb-1">Dialect</label>
					<select
						name="dialect"
						value={form.dialect}
						onChange={handleChange}
						className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent">
						<option value="mysql">MySQL</option>
						<option value="postgresql">PostgreSQL</option>
					</select>
				</div>

				<div className="grid grid-cols-2 gap-4">
					<div>
						<label className="block text-sm font-medium text-gray-700 mb-1">Host</label>
						<input
							name="host"
							value={form.host}
							onChange={handleChange}
							className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
						/>
					</div>

					<div>
						<label className="block text-sm font-medium text-gray-700 mb-1">Port</label>
						<input
							name="port"
							value={form.port}
							onChange={handleChange}
							className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
						/>
					</div>
				</div>

				<div>
					<label className="block text-sm font-medium text-gray-700 mb-1">User</label>
					<input
						name="user"
						value={form.user}
						onChange={handleChange}
						className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
					/>
				</div>

				<div>
					<label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
					<input
						name="password"
						type="password"
						value={form.password}
						onChange={handleChange}
						className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
					/>
				</div>

				<div>
					<label className="block text-sm font-medium text-gray-700 mb-1">Database</label>
					<input
						name="database"
						value={form.database}
						onChange={handleChange}
						className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
					/>
				</div>
			</div>

			<button
				onClick={() => onSubmit(form)}
				className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-md transition-colors duration-200 shadow-md hover:shadow-lg">
				Connect
			</button>
		</div>
	);
}
