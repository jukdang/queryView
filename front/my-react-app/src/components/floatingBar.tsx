import { faArrowUp, faSliders, faSort } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { toPng } from "html-to-image";
import { getNodesBounds, getViewportForBounds, useReactFlow } from "reactflow";
import { useAlignNodes } from "../hooks/useAlignNodes";

function downloadImage(dataUrl: string) {
	const a = document.createElement("a");

	a.setAttribute("download", "reactflow.png");
	a.setAttribute("href", dataUrl);
	a.click();
}

const imageWidth: number = 1024;
const imageHeight: number = 768;

interface FloatingBarProps {
	setToggleControl?: (value: boolean) => void;
}

const FloatingBar = ({ setToggleControl }: FloatingBarProps) => {
	const { getNodes } = useReactFlow();
	const { alignX, align2D } = useAlignNodes();

	const reactFlowToPng = () => {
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
		}).then(downloadImage);
	};

	return (
		<div className="fixed bottom-4 right-4 flex flex-col items-center justify-between bg-white bg-opacity-80 backdrop-blur-md rounded-full px-2 py-2 shadow-lg my-auto transition-all duration-300 hover:shadow-xl hover:bg-opacity-90">
			<button
				onClick={reactFlowToPng}
				className="text-red-500 hover:text-red-600 my-2 transition-transform duration-200 ease-in-out hover:scale-110 ">
				<svg stroke="currentColor" viewBox="0 0 24 24" fill="none" className="h-6 w-6" xmlns="http://www.w3.org/2000/svg">
					<path
						d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
						strokeWidth={2}
						strokeLinejoin="round"
						strokeLinecap="round"
					/>
				</svg>
			</button>

			<button
				onClick={() => {
					align2D();
				}}
				className="text-blue-600 hover:text-blue-800 my-2 transition-transform duration-200 ease-in-out hover:-translate-y-1  rounded-full">
				<FontAwesomeIcon icon={faSort} />
			</button>

			<button
				onClick={() => {
					alignX();
				}}
				className="text-gray-600 hover:text-gray-800 my-2 transition-transform duration-200 ease-in-out hover:-translate-y-1  rounded-full">
				<FontAwesomeIcon icon={faSort} />
			</button>

			<button
				onClick={() => setToggleControl && setToggleControl((prev) => !prev)}
				className="text-gray-600 hover:text-gray-800 my-2 transition-transform duration-200 ease-in-out hover:-translate-y-1  rounded-full">
				<FontAwesomeIcon icon={faSliders} />
			</button>

			<button
				onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
				className="text-gray-600 hover:text-gray-800 my-2 transition-transform duration-200 ease-in-out hover:-translate-y-1  rounded-full">
				<FontAwesomeIcon icon={faArrowUp} />
			</button>
		</div>
	);
};

export default FloatingBar;
