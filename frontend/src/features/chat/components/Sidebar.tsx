import { useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import { Bookmark, Copy, Plus, Settings, UserRound } from "lucide-react";
import "./Sidebar.css";

const accountId = "01936f7a-8b2c-7a41-9d82-5c0e8a4b1234";

const conversations = [
	{
		name: "Alice",
		folder: "Work",
		avatar: "/images/alice_avatar.jpeg",
		preview: "Hey, are you free?",
		time: "12:45",
		status: "read",
	},
	{
		name: "Brandon",
		folder: "Personal",
		avatar: "/images/brandon_avatar.jpg",
		preview: "man did you see the game last night?",
		time: "10:22",
		status: "sent-unread",
	},
	{
		name: "Jessica",
		folder: "Personal",
		avatar: "/images/jessica_avatar.png",
		preview:
			"are you even reading this? I sent you a message like 2 hours ago",
		time: "09:14",
		status: "unread-count",
		unreadCount: 3,
	},
	{
		name: "David",
		folder: "Personal",
		avatar: "/images/david_avatar.png",
		preview: "Is typing...",
		time: "Yesterday",
		status: "typing",
	},
] as const;

export default function Sidebar() {
	const [activeConversation, setActiveConversation] = useState("David");
	const [selectedFolder, setSelectedFolder] = useState("All");
	const [customFolders, setCustomFolders] = useState<string[]>([]);
	const [folderDropdownOpen, setFolderDropdownOpen] = useState(false);
	const [folderDropdownClosing, setFolderDropdownClosing] = useState(false);
	const [createOpen, setCreateOpen] = useState(false);
	const [createClosing, setCreateClosing] = useState(false);
	const [folderName, setFolderName] = useState("");
	const [profileOpen, setProfileOpen] = useState(false);
	const [profileClosing, setProfileClosing] = useState(false);
	const [uidOpen, setUidOpen] = useState(false);
	const [uidClosing, setUidClosing] = useState(false);
	const [position, setPosition] = useState({ top: 0, left: 0 });

	const profileButtonRef = useRef<HTMLButtonElement>(null);
	const profileRef = useRef<HTMLDivElement>(null);
	const profileInfoRef = useRef<HTMLButtonElement>(null);
	const uidRef = useRef<HTMLDivElement>(null);
	const folderButtonRef = useRef<HTMLButtonElement>(null);
	const folderRef = useRef<HTMLDivElement>(null);
	const createButtonRef = useRef<HTMLButtonElement>(null);
	const createRef = useRef<HTMLDivElement>(null);
	const uidLeaveAnchorRef = useRef<{ x: number; y: number } | null>(null);
	const folderLeaveAnchorRef = useRef<{ x: number; y: number } | null>(null);
	const createLeaveAnchorRef = useRef<{ x: number; y: number } | null>(null);

	const clampPosition = (rect: DOMRect, width: number, height: number) => {
		const left = Math.min(
			Math.max(rect.right + 8, 8),
			window.innerWidth - width - 8
		);
		const top = Math.min(
			Math.max(rect.top + rect.height / 2, height / 2 + 8),
			window.innerHeight - height / 2 - 8
		);
		return { top, left };
	};

	const closeProfile = () => {
		if (!profileOpen || profileClosing) return;
		setProfileClosing(true);
	};

	const closeUid = () => {
		if (!uidOpen || uidClosing) return;
		setUidClosing(true);
	};

	const closeFolder = () => {
		if (!folderDropdownOpen || folderDropdownClosing) return;
		setFolderDropdownClosing(true);
	};

	const closeCreate = () => {
		if (!createOpen || createClosing) return;
		setCreateClosing(true);
	};

	useEffect(() => {
		if (!profileOpen) return;
		const pointerMove = (event: PointerEvent) => {
			const menu = profileRef.current;
			if (!menu) return;
			const rect = menu.getBoundingClientRect();
			const distance = Math.hypot(
				event.clientX - Math.max(rect.left, Math.min(event.clientX, rect.right)),
				event.clientY - Math.max(rect.top, Math.min(event.clientY, rect.bottom))
			);
			if (distance >= 100) closeProfile();
		};
		const pointerDown = (event: PointerEvent) => {
			const target = event.target as Node;
			if (
				profileRef.current?.contains(target) ||
				profileButtonRef.current?.contains(target)
			)
				return;
			closeProfile();
		};
		const keyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") closeProfile();
		};
		document.addEventListener("pointermove", pointerMove);
		document.addEventListener("pointerdown", pointerDown);
		document.addEventListener("keydown", keyDown);
		return () => {
			document.removeEventListener("pointermove", pointerMove);
			document.removeEventListener("pointerdown", pointerDown);
			document.removeEventListener("keydown", keyDown);
		};
	}, [profileOpen, profileClosing]);

	useEffect(() => {
		if (!uidOpen) return;
		uidLeaveAnchorRef.current = null;
		const pointerMove = (event: PointerEvent) => {
			const trigger = profileInfoRef.current;
			const menu = uidRef.current;
			if (!trigger) return;
			const triggerRect = trigger.getBoundingClientRect();
			const menuRect = menu?.getBoundingClientRect();
			const insideTrigger =
				event.clientX >= triggerRect.left &&
				event.clientX <= triggerRect.right &&
				event.clientY >= triggerRect.top &&
				event.clientY <= triggerRect.bottom;
			const insideMenu =
				menuRect &&
				event.clientX >= menuRect.left &&
				event.clientX <= menuRect.right &&
				event.clientY >= menuRect.top &&
				event.clientY <= menuRect.bottom;
			if (insideTrigger || insideMenu) {
				uidLeaveAnchorRef.current = null;
				return;
			}
			if (!uidLeaveAnchorRef.current) {
				uidLeaveAnchorRef.current = { x: event.clientX, y: event.clientY };
				return;
			}
			const leave = uidLeaveAnchorRef.current;
			if (Math.hypot(event.clientX - leave.x, event.clientY - leave.y) >= 100)
				closeUid();
		};
		const outside = (event: PointerEvent) => {
			const target = event.target as Node;
			if (uidRef.current?.contains(target) || profileInfoRef.current?.contains(target))
				return;
			closeUid();
		};
		const key = (event: KeyboardEvent) => {
			if (event.key === "Escape") closeUid();
		};
		document.addEventListener("pointermove", pointerMove);
		document.addEventListener("pointerdown", outside);
		document.addEventListener("keydown", key);
		return () => {
			document.removeEventListener("pointermove", pointerMove);
			document.removeEventListener("pointerdown", outside);
			document.removeEventListener("keydown", key);
		};
	}, [uidOpen, uidClosing]);

	useEffect(() => {
		if (!folderDropdownOpen) return;
		folderLeaveAnchorRef.current = null;
		const pointerMove = (event: PointerEvent) => {
			const trigger = folderButtonRef.current;
			const menu = folderRef.current;
			if (!trigger) return;
			const triggerRect = trigger.getBoundingClientRect();
			const menuRect = menu?.getBoundingClientRect();
			const insideTrigger =
				event.clientX >= triggerRect.left &&
				event.clientX <= triggerRect.right &&
				event.clientY >= triggerRect.top &&
				event.clientY <= triggerRect.bottom;
			const insideMenu =
				menuRect &&
				event.clientX >= menuRect.left &&
				event.clientX <= menuRect.right &&
				event.clientY >= menuRect.top &&
				event.clientY <= menuRect.bottom;
			if (insideTrigger || insideMenu) {
				folderLeaveAnchorRef.current = null;
				return;
			}
			if (!folderLeaveAnchorRef.current) {
				folderLeaveAnchorRef.current = { x: event.clientX, y: event.clientY };
				return;
			}
			const leave = folderLeaveAnchorRef.current;
			if (Math.hypot(event.clientX - leave.x, event.clientY - leave.y) >= 100)
				closeFolder();
		};
		const outside = (event: PointerEvent) => {
			const target = event.target as Node;
			if (folderRef.current?.contains(target) || folderButtonRef.current?.contains(target))
				return;
			closeFolder();
		};
		const key = (event: KeyboardEvent) => {
			if (event.key === "Escape") closeFolder();
		};
		document.addEventListener("pointermove", pointerMove);
		document.addEventListener("pointerdown", outside);
		document.addEventListener("keydown", key);
		return () => {
			document.removeEventListener("pointermove", pointerMove);
			document.removeEventListener("pointerdown", outside);
			document.removeEventListener("keydown", key);
		};
	}, [folderDropdownOpen, folderDropdownClosing]);

	useEffect(() => {
		if (!createOpen) return;
		createLeaveAnchorRef.current = null;
		const pointerMove = (event: PointerEvent) => {
			const trigger = createButtonRef.current;
			const popup = createRef.current;
			if (!trigger) return;
			const triggerRect = trigger.getBoundingClientRect();
			const popupRect = popup?.getBoundingClientRect();
			const insideTrigger =
				event.clientX >= triggerRect.left &&
				event.clientX <= triggerRect.right &&
				event.clientY >= triggerRect.top &&
				event.clientY <= triggerRect.bottom;
			const insidePopup =
				popupRect &&
				event.clientX >= popupRect.left &&
				event.clientX <= popupRect.right &&
				event.clientY >= popupRect.top &&
				event.clientY <= popupRect.bottom;
			if (insideTrigger || insidePopup) {
				createLeaveAnchorRef.current = null;
				return;
			}
			if (!createLeaveAnchorRef.current) {
				createLeaveAnchorRef.current = { x: event.clientX, y: event.clientY };
				return;
			}
			const leave = createLeaveAnchorRef.current;
			if (Math.hypot(event.clientX - leave.x, event.clientY - leave.y) >= 100)
				closeCreate();
		};
		const outside = (event: PointerEvent) => {
			const target = event.target as Node;
			if (createRef.current?.contains(target) || createButtonRef.current?.contains(target))
				return;
			closeCreate();
		};
		const key = (event: KeyboardEvent) => {
			if (event.key === "Escape") closeCreate();
		};
		document.addEventListener("pointermove", pointerMove);
		document.addEventListener("pointerdown", outside);
		document.addEventListener("keydown", key);
		return () => {
			document.removeEventListener("pointermove", pointerMove);
			document.removeEventListener("pointerdown", outside);
			document.removeEventListener("keydown", key);
		};
	}, [createOpen, createClosing]);

	const toggleProfile = () => {
		if (profileOpen) {
			closeProfile();
			return;
		}
		if (profileButtonRef.current)
			setPosition(
				clampPosition(
					profileButtonRef.current.getBoundingClientRect(),
					190,
					132
				)
			);
		setProfileClosing(false);
		setProfileOpen(true);
		setUidOpen(false);
		setUidClosing(false);
	};

	const toggleUid = () => {
		if (uidOpen) {
			closeUid();
			return;
		}
		if (profileInfoRef.current)
			setPosition(
				clampPosition(
					profileInfoRef.current.getBoundingClientRect(),
					280,
					64
				)
			);
		setUidClosing(false);
		setUidOpen(true);
		setProfileOpen(false);
		setProfileClosing(false);
	};

	const toggleFolder = () => {
		if (folderDropdownOpen) {
			closeFolder();
			return;
		}
		setFolderDropdownClosing(false);
		setFolderDropdownOpen(true);
	};

	const toggleCreate = () => {
		if (createOpen) {
			closeCreate();
			return;
		}
		setCreateClosing(false);
		setCreateOpen(true);
	};

	const createFolder = () => {
		const name = folderName.trim();
		if (!name) return;
		setCustomFolders((folders) =>
			folders.includes(name) ? folders : [...folders, name]
		);
		setSelectedFolder(name);
		setFolderName("");
		closeCreate();
	};

	const chooseFolder = (event: ReactMouseEvent<HTMLButtonElement>, folder: string) => {
		const item = event.currentTarget;
		const rect = item.getBoundingClientRect();
		item.style.setProperty("--fill-x", `${event.clientX - rect.left}px`);
		item.style.setProperty("--fill-y", `${event.clientY - rect.top}px`);
		item.classList.remove("folder-option--animating");
		void item.offsetWidth;
		item.classList.add("folder-option--animating");
		setSelectedFolder(folder);
		window.setTimeout(closeFolder, 220);
	};

	const animateConversation = (event: ReactMouseEvent<HTMLButtonElement>, name: string) => {
		const button = event.currentTarget;
		const rect = button.getBoundingClientRect();
		button.style.setProperty("--fill-x", `${event.clientX - rect.left}px`);
		button.style.setProperty("--fill-y", `${event.clientY - rect.top}px`);
		button.classList.remove("conversation--animating");
		void button.offsetWidth;
		button.classList.add("conversation--animating");
		setActiveConversation(name);
	};

	const animateProfileItem = (event: ReactMouseEvent<HTMLButtonElement>) => {
		const item = event.currentTarget;
		const rect = item.getBoundingClientRect();
		item.style.setProperty("--fill-x", `${event.clientX - rect.left}px`);
		item.style.setProperty("--fill-y", `${event.clientY - rect.top}px`);
		item.classList.remove("profile-menu-item--animating");
		void item.offsetWidth;
		item.classList.add("profile-menu-item--animating");
		closeProfile();
	};

	const copyAccountId = async (event: ReactMouseEvent<HTMLButtonElement>) => {
		const button = event.currentTarget;
		const rect = button.getBoundingClientRect();

		button.style.setProperty("--fill-x", `${event.clientX - rect.left}px`);
		button.style.setProperty("--fill-y", `${event.clientY - rect.top}px`);
		button.classList.remove("uid-copy--animating");
		void button.offsetWidth;
		button.classList.add("uid-copy--animating");

		await navigator.clipboard.writeText(accountId);
		closeUid();
	};

	const visibleConversations = conversations.filter((conversation) => {
		if (selectedFolder === "All") return true;
		if (selectedFolder === "Personal" || selectedFolder === "Work")
			return conversation.folder === selectedFolder;
		return customFolders.includes(selectedFolder);
	});

	return (
		<aside className="sidebar">
			<header className="sidebar-header">
				<input
					className="sidebar-search"
					type="search"
					aria-label="Search chats"
					placeholder="Search chats"
				/>
				<div className="folder-toolbar">
					<button
						ref={createButtonRef}
						className="folder-create-button"
						type="button"
						aria-label="Create new folder"
						onClick={toggleCreate}
					>
						<Plus size={18} />
						<span className="folder-tooltip">Create new folder</span>
					</button>
					<div className="folder-select-wrap">
						<button
							ref={folderButtonRef}
							className="folder-select"
							type="button"
							aria-haspopup="menu"
							aria-expanded={folderDropdownOpen}
							onClick={toggleFolder}
						>
							{selectedFolder}
						</button>
						{folderDropdownOpen && (
							<div
								ref={folderRef}
								className={`folder-dropdown ${
									folderDropdownClosing
										? "folder-dropdown--closing"
										: "folder-dropdown--opening"
								}`}
								role="menu"
								onAnimationEnd={() => {
									if (folderDropdownClosing)
										setFolderDropdownOpen(false);
								}}
							>
								{["All", "Personal", "Work", ...customFolders].map((folder) => (
									<button
										key={folder}
										className={`folder-option ${
											selectedFolder === folder
												? "folder-option--active"
												: ""
										}`}
										type="button"
										role="menuitem"
										onClick={(event) => chooseFolder(event, folder)}
									>
										{folder}
									</button>
								))}
							</div>
						)}
					</div>
				</div>
			</header>

			<nav className="conversation-list" aria-label="Chats">
				{visibleConversations.map((conversation) => (
					<button
						key={conversation.name}
						className={`conversation ${
							activeConversation === conversation.name
								? "conversation--active"
								: ""
						}`}
						type="button"
						onClick={(event) =>
							animateConversation(event, conversation.name)
						}
					>
						<img
							src={conversation.avatar}
							alt={conversation.name}
							className="conversation-avatar"
						/>
						<div className="conversation-details">
							<div className="conversation-top">
								<strong className="conversation-name">
									{conversation.name}
								</strong>
								<div className="conversation-meta">
									{conversation.status === "read" ||
									conversation.status === "typing" ? (
										<span className="conversation-status conversation-status--read">
											✓✓
										</span>
									) : null}
									{conversation.status === "sent-unread" && (
										<span className="conversation-status conversation-status--sent-unread">
											✓
										</span>
									)}
									<time>{conversation.time}</time>
								</div>
							</div>
							<div className="conversation-bottom">
								<div
									className={`conversation-preview ${
										conversation.status === "typing"
											? "conversation-preview--typing"
											: ""
									}`}
								>
									{conversation.preview}
								</div>
								{conversation.status === "unread-count" && (
									<span className="conversation-status conversation-status--unread-count">
										{conversation.unreadCount}
									</span>
								)}
							</div>
						</div>
					</button>
				))}
			</nav>

			<footer className="profile-footer">
				<button
					ref={profileButtonRef}
					className="profile-avatar-button"
					type="button"
					aria-label="Open profile menu"
					onClick={toggleProfile}
				>
					<img
						src="/images/own_avatar.jpg"
						alt="Kaisa Virtanen"
						className="profile-avatar"
					/>
				</button>
				<button
					ref={profileInfoRef}
					className="profile-info"
					type="button"
					aria-label="Open copy account ID menu"
					onClick={toggleUid}
				>
					<strong className="profile-name">Kaisa Virtanen</strong>
					<span className="profile-uid">{accountId}</span>
				</button>

				{profileOpen && (
					<div
						ref={profileRef}
						className={`profile-menu ${
							profileClosing ? "profile-menu--closing" : "profile-menu--opening"
						}`}
						role="menu"
						style={{ top: position.top, left: position.left }}
						onAnimationEnd={() => {
							if (profileClosing) setProfileOpen(false);
						}}
					>
						{[
							{ label: "My profile", icon: UserRound },
							{ label: "Saved messages", icon: Bookmark },
							{ label: "Settings", icon: Settings },
						].map(({ label, icon: Icon }) => (
							<button
								key={label}
								className="profile-menu-item"
								type="button"
								role="menuitem"
								onClick={animateProfileItem}
							>
								<Icon size={18} />
								<span>{label}</span>
							</button>
						))}
					</div>
				)}

				{uidOpen && (
					<div
						ref={uidRef}
						className={`uid-menu ${
							uidClosing ? "uid-menu--closing" : "uid-menu--opening"
						}`}
						role="menu"
						style={{ top: position.top, left: position.left }}
						onAnimationEnd={() => {
							if (uidClosing) setUidOpen(false);
						}}
					>
						<button
							className="uid-copy"
							type="button"
							role="menuitem"
							onClick={copyAccountId}
						>
							<Copy size={18} />
							<span>Copy account ID</span>
						</button>
					</div>
				)}
			</footer>

			{createOpen && (
				<div
					ref={createRef}
					className={`create-folder-popup ${
						createClosing ? "create-folder-popup--closing" : "create-folder-popup--opening"
					}`}
					onAnimationEnd={() => {
						if (createClosing) setCreateOpen(false);
					}}
				>
					<input
						className="folder-name-input"
						type="text"
						value={folderName}
						onChange={(event) => setFolderName(event.target.value)}
						onKeyDown={(event) => {
							if (event.key === "Enter") createFolder();
							if (event.key === "Escape") closeCreate();
						}}
						placeholder="Folder name"
						autoFocus
					/>
					<button
						className="folder-create-submit"
						type="button"
						onClick={createFolder}
					>
						Create
					</button>
				</div>
			)}
		</aside>
	);
}
