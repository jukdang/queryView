import { faEdit, faPlus, faTrash } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useState } from "react";

interface Snapshot {
	snapshot_id: string;
	name: string;
	selected_tables: string[];
	schemas: any;
	mode: string;
}

interface Props {
	snapshots: Snapshot[];
	activeSnapshotId: string;
	onAddSnapshot: () => void;
	onDeleteSnapshot: (id: string) => void;
	onRenameSnapshot: (id: string, name: string) => void;
	onSnapshotChange: (id: string) => void;
}

const SnapShots = ({ snapshots, activeSnapshotId, onAddSnapshot, onDeleteSnapshot, onRenameSnapshot, onSnapshotChange }: Props) => {
	const [editingId, setEditingId] = useState<string | null>(null);
	const [editName, setEditName] = useState("");

	const handleEdit = (snapshot: Snapshot) => {
		setEditingId(snapshot.snapshot_id);
		setEditName(snapshot.name);
	};

	const handleSaveEdit = (id: string) => {
		if (editName.trim()) {
			onRenameSnapshot(id, editName.trim());
		}
		setEditingId(null);
	};

	const handleDelete = (id: string) => {
		if (confirm("이 스냅샷을 삭제하시겠습니까?")) {
			onDeleteSnapshot(id);
		}
	};

	return (
		<div className="bg-white rounded-lg shadow-lg p-4">
			<div className="flex items-center justify-between mb-4">
				<h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
					<span className="text-purple-600">📸</span>
					Snapshots
				</h2>
				<button
					onClick={onAddSnapshot}
					className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2">
					<FontAwesomeIcon icon={faPlus} />새 스냅샷
				</button>
			</div>

			<div className="space-y-2">
				{snapshots.map((snapshot) => (
					<div
						key={snapshot.snapshot_id}
						className={`p-3 rounded-md border-2 transition-all cursor-pointer ${
							snapshot.snapshot_id === activeSnapshotId
								? "border-blue-500 bg-blue-50"
								: "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
						}`}
						onClick={() => onSnapshotChange(snapshot.snapshot_id)}>
						<div className="flex items-center justify-between">
							<div className="flex-1">
								{editingId === snapshot.snapshot_id ? (
									<input
										type="text"
										value={editName}
										onChange={(e) => setEditName(e.target.value)}
										onBlur={() => handleSaveEdit(snapshot.snapshot_id)}
										onKeyDown={(e) => {
											if (e.key === "Enter") handleSaveEdit(snapshot.snapshot_id);
											if (e.key === "Escape") setEditingId(null);
										}}
										onClick={(e) => e.stopPropagation()}
										autoFocus
										className="px-2 py-1 border border-blue-500 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
									/>
								) : (
									<div>
										<h3 className="font-semibold text-gray-800">{snapshot.name}</h3>
										<p className="text-sm text-gray-600">
											테이블: {snapshot.selected_tables.length}개 | 모드: {snapshot.mode}
										</p>
									</div>
								)}
							</div>
							<div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
								<button
									onClick={() => handleEdit(snapshot)}
									className="p-2 text-blue-600 hover:bg-blue-100 rounded transition-colors">
									<FontAwesomeIcon icon={faEdit} />
								</button>
								<button
									onClick={() => handleDelete(snapshot.snapshot_id)}
									disabled={snapshots.length === 1}
									className="p-2 text-red-600 hover:bg-red-100 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
									<FontAwesomeIcon icon={faTrash} />
								</button>
							</div>
						</div>
					</div>
				))}
			</div>
		</div>
	);
};

export default SnapShots;
