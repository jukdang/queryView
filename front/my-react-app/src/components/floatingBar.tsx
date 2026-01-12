import { faLeftRight, faSliders, faUpDownLeftRight } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { toPng } from "html-to-image";
import { getNodesBounds, getViewportForBounds, useReactFlow } from "reactflow";
import { useAlignNodes } from "../hooks/useAlignNodes";

function downloadImage(dataUrl: string, snapshotName?: string, mode?: "physical" | "logical") {
	const a = document.createElement("a");

	a.setAttribute("download", snapshotName ? `${snapshotName}${mode && mode == "physical" ? "-물리" : "-논리"}.png` : "queryView.png");
	a.setAttribute("href", dataUrl);
	a.click();
}

const imageWidth: number = 1024;
const imageHeight: number = 768;

interface FloatingBarProps {
	setToggleControl?: React.Dispatch<React.SetStateAction<boolean>>;
	onNodeChange?: (nodes: Record<string, { position: { x: number; y: number } }>, mode?: "physical" | "logical") => void;
	mode?: "physical" | "logical";
	snapshotName?: string;
}

const FloatingBar = ({ setToggleControl, onNodeChange, mode, snapshotName }: FloatingBarProps) => {
	const { getNodes } = useReactFlow();
	const { alignX, align2D } = useAlignNodes();

	const reactFlowToPng = (snapshotName?: string, mode?: "physical" | "logical") => {
		const nodesBounds = getNodesBounds(getNodes());

		const viewport = getViewportForBounds(nodesBounds, imageWidth, imageHeight, 0.5, 2);

		const viewportElement = document.querySelector(".react-flow__viewport") as HTMLElement;
		if (!viewportElement) return;

		toPng(viewportElement, {
			backgroundColor: "#ffffff",
			width: imageWidth,
			height: imageHeight,
			style: {
				width: imageWidth.toString(),
				height: imageHeight.toString(),
				transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
			},
			pixelRatio: 3,
		}).then((dataUrl) => downloadImage(dataUrl, snapshotName, mode));
	};

	return (
		<div className="fixed bottom-4 right-4 flex flex-col items-center justify-between bg-white bg-opacity-80 backdrop-blur-md rounded-full px-2 py-2 shadow-lg my-auto transition-all duration-300 hover:shadow-xl hover:bg-opacity-90">
			<button
				onClick={() => reactFlowToPng(snapshotName, mode)}
				className="relative text-red-500 hover:text-red-600 my-2 transition-transform duration-200 ease-in-out hover:scale-110 group">
				<svg stroke="currentColor" viewBox="0 0 24 24" fill="none" className="h-6 w-6" xmlns="http://www.w3.org/2000/svg">
					<path
						d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
						strokeWidth={2}
						strokeLinejoin="round"
						strokeLinecap="round"
					/>
				</svg>
				<span className="absolute right-full mr-2 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-gray-800 text-white text-sm rounded-md whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none">
					PNG 저장
				</span>
			</button>

			<button
				onClick={() => {
					align2D(onNodeChange);
				}}
				className="relative text-gray-600 hover:text-gray-800 my-2 transition-transform duration-200 ease-in-out hover:scale-110 rounded-full group">
				<FontAwesomeIcon icon={faUpDownLeftRight} />
				<span className="absolute right-full mr-2 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-gray-800 text-white text-sm rounded-md whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none">
					자동 정렬
				</span>
			</button>

			<button
				onClick={() => {
					alignX(onNodeChange);
				}}
				className="relative text-gray-600 hover:text-gray-800 my-2 transition-transform duration-200 ease-in-out hover:scale-110 rounded-full group">
				<FontAwesomeIcon icon={faLeftRight} />
				<span className="absolute right-full mr-2 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-gray-800 text-white text-sm rounded-md whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none">
					가로 정렬
				</span>
			</button>

			<button
				onClick={() => setToggleControl && setToggleControl((prev: boolean) => !prev)}
				className="relative text-gray-600 hover:text-gray-800 my-2 transition-transform duration-200 ease-in-out hover:scale-110 rounded-full group">
				<FontAwesomeIcon icon={faSliders} />
				<span className="absolute right-full mr-2 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-gray-800 text-white text-sm rounded-md whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none">
					컨트롤 토글
				</span>
			</button>

			{/* <button
				onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
				className="relative text-gray-600 hover:text-gray-800 my-2 transition-transform duration-200 ease-in-out hover:scale-110 rounded-full group">
				<FontAwesomeIcon icon={faArrowUp} />
				<span className="absolute right-full mr-2 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-gray-800 text-white text-sm rounded-md whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none">
					맨 위로
				</span>
			</button> */}
		</div>
	);
};

export default FloatingBar;
