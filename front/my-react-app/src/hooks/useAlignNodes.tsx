import type { Node, XYPosition } from "reactflow";
import { useReactFlow } from "reactflow";

export function useAlignNodes() {
	const { getNodes, setNodes, getZoom, fitView } = useReactFlow();

	const getNodeSize = (node: Node, zoom: number) => {
		const nodeElement = document.querySelector(`[data-id="${node.id}"]`) as HTMLElement;
		let width = 300;
		let height = 200;

		if (nodeElement) {
			const rect = nodeElement.getBoundingClientRect();
			width = rect.width / zoom;
			height = rect.height / zoom;
		} else if (node.width && node.height) {
			width = node.width;
			height = node.height;
		}

		return { width, height };
	};

	const alignedNodeInfo = (nodes: Node[]) => {
		const newNodesInfo = nodes.reduce((acc: Record<string, { position: { x: number; y: number } }>, node) => {
			acc[node.id] = { position: node.position };
			return acc;
		}, {});

		return newNodesInfo;
	};

	const align2D = (
		onNodeChange?: (newNodesInfo: Record<string, { position: { x: number; y: number } }>) => void,
		spacing: number = 30,
		startX: number = 0,
		startY: number = 0
	) => {
		const nodes = getNodes();
		const zoom = getZoom();

		// 노드 크기 정보 수집
		const nodeInfos = nodes.map((node) => {
			const { width, height } = getNodeSize(node, zoom);
			return { node, width, height };
		});

		// 높이 기준 내림차순 정렬 (큰 것부터 배치)
		nodeInfos.sort((a, b) => b.height - a.height);

		// 컬럼 기반 packing
		interface Column {
			x: number;
			width: number;
			height: number;
			nodes: Array<{ node: Node; width: number; height: number; y: number }>;
		}

		const columns: Column[] = [];

		// 목표 높이 계산: 전체 면적을 기반으로 height : width = 1 : 1.5 비율로
		const totalArea = nodeInfos.reduce((sum, n) => sum + n.width * n.height, 0);
		const totalSpacingArea = nodeInfos.length * spacing * spacing; // spacing 면적 추가
		const targetArea = totalArea + totalSpacingArea;

		// targetArea = targetHeight * (targetHeight * 1.5)
		// targetHeight^2 * 1.5 = targetArea
		// targetHeight = sqrt(targetArea / 1.5)
		const targetColumnHeight = Math.sqrt(targetArea / 1.5);

		nodeInfos.forEach(({ node, width, height }) => {
			// 모든 컬럼 중 가장 높이가 낮은 컬럼 찾기
			let bestColumn: Column | null = null;
			let minHeight = Infinity;

			for (const column of columns) {
				// 컬럼에 공간이 있는지 확인
				if (column.height + height + spacing <= targetColumnHeight) {
					if (column.height < minHeight) {
						minHeight = column.height;
						bestColumn = column;
					}
				}
			}

			// 가장 낮은 컬럼에 노드 추가
			if (bestColumn) {
				const y = bestColumn.height;
				bestColumn.nodes.push({ node, width, height, y });
				bestColumn.height += height + spacing;
				bestColumn.width = Math.max(bestColumn.width, width);
			} else {
				// 적합한 컬럼이 없으면 새 컬럼 생성
				const x = columns.length === 0 ? startX : columns[columns.length - 1].x + columns[columns.length - 1].width + spacing;
				columns.push({
					x,
					width,
					height: height + spacing,
					nodes: [{ node, width, height, y: 0 }],
				});
			}
		});

		// 최종 위치 설정 - 각 컬럼의 실제 x 위치 재계산
		let currentX = startX;
		const alignedNodes: Node[] = [];
		columns.forEach((column) => {
			column.nodes.forEach(({ node, y }) => {
				alignedNodes.push({
					...node,
					position: { x: currentX, y: startY + y },
				});
			});
			// 다음 컬럼은 현재 컬럼의 최대 width + spacing만큼 떨어진 곳에 배치
			currentX += column.width + spacing;
		});

		setNodes(alignedNodes);
		if (onNodeChange) {
			onNodeChange(alignedNodeInfo(alignedNodes));
		}

		setTimeout(() => {
			fitView({ padding: 0.05, duration: 300 });
		}, 0);
	};

	const alignX = (
		onNodeChange?: (newNodesInfo: Record<string, { position: { x: number; y: number } }>) => void,
		spacing: number = 30,
		startX: number = 0,
		startY: number = 0
	) => {
		const nodes = getNodes();
		const zoom = getZoom();
		const alignedNodes: Node[] = [];
		let currentX = startX;

		nodes.forEach((node) => {
			const { width } = getNodeSize(node, zoom);

			const newPosition: XYPosition = {
				x: currentX,
				y: startY,
			};

			alignedNodes.push({
				...node,
				position: newPosition,
			});

			currentX += width + spacing;
		});

		setNodes(alignedNodes);
		if (onNodeChange) {
			onNodeChange(alignedNodeInfo(alignedNodes));
		}

		setTimeout(() => {
			fitView({ padding: 0.05, duration: 300 });
		}, 0);
	};

	return { alignX, align2D };
}
