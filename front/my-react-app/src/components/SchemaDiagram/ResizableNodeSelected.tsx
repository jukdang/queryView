import { memo } from "react";
import { NodeResizer } from "reactflow";

interface ResizableNodeSelectedProps {
	data: {
		label: React.ReactNode;
	};
	selected: boolean;
}

const ResizableNodeSelected = ({ data, selected }: ResizableNodeSelectedProps) => {
	return (
		<>
			<div className="border border-gray-300 bg-white rounded-md shadow-md">
				<NodeResizer lineClassName="rounded-md" color="#ff0071" isVisible={selected} minWidth={150} minHeight={30} />
				<div>{data.label}</div>
			</div>
		</>
	);
};

export default memo(ResizableNodeSelected);
