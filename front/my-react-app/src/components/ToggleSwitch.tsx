import styled from "styled-components";

interface SwitchProps {
	toggle: boolean;
	setToggle: (value: boolean) => void;
}
const ToggleSwitch = ({ toggle, setToggle }: SwitchProps) => {
	return (
		<StyledWrapper>
			<input checked={toggle} onChange={() => setToggle(!toggle)} type="checkbox" className="switch" />
			<span className="status-text">{toggle ? "On" : "Off"}</span>
		</StyledWrapper>
	);
};

const StyledWrapper = styled.div`
	display: flex;
	align-items: center;
	gap: 0.5rem;

	.icon {
		font-size: 1.25rem;
	}

	.status-text {
		font-size: 0.875rem;
		font-weight: 500;
		color: #374151;
		min-width: 2rem;
	}

	.switch {
		position: relative;
		height: 1.5rem;
		width: 3rem;
		cursor: pointer;
		appearance: none;
		-webkit-appearance: none;
		border-radius: 9999px;
		background-color: rgba(100, 116, 139, 0.377);
		transition: all 0.3s ease;
	}

	.switch:checked {
		background-color: rgba(32, 151, 243, 1);
	}

	.switch::before {
		position: absolute;
		content: "";
		left: calc(1.5rem - 1.7rem);
		top: calc(1.5rem - 1.6rem);
		display: block;
		height: 1.7rem;
		width: 1.7rem;
		cursor: pointer;
		border: 1px solid rgba(100, 116, 139, 0.527);
		border-radius: 9999px;
		background-color: rgba(255, 255, 255, 1);
		box-shadow: 0 3px 10px rgba(100, 116, 139, 0.327);
		transition: all 0.3s ease;
	}

	.switch:hover::before {
		box-shadow: 0 0 0px 8px rgba(0, 0, 0, 0.15);
	}

	.switch:checked:hover::before {
		box-shadow: 0 0 0px 8px rgba(32, 151, 243, 0.15);
	}

	.switch:checked:before {
		transform: translateX(100%);
		border-color: rgba(32, 151, 243, 1);
	}
`;

export default ToggleSwitch;
