import { NavLink } from "react-router-dom";
import { Home, Package, Plus, Inbox, UserRound } from "lucide-react";

const navItems = [
  { label: "Beranda", path: "/user", icon: Home },
  { label: "Pengiriman", path: "/user/shipments", icon: Package },
  { label: "Buat", path: "/user/create-shipment", icon: Plus, isMain: true },
  { label: "Penerimaan", path: "/user/incoming", icon: Inbox },
  { label: "Profil", path: "/user/profile", icon: UserRound },
];

export default function UserBottomNav() {
  return (
    <>
      <nav className="user-bottom-nav d-lg-none">
        <svg
          className="user-bottom-nav-shape"
          viewBox="0 0 390 92"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="
              M 16 8
              H 128
              C 152 8 156 60 195 60
              C 234 60 238 8 262 8
              H 374
              C 383 8 390 15 390 24
              V 92
              H 0
              V 24
              C 0 15 7 8 16 8
              Z
            "
            fill="#FFFFFF"
            stroke="rgba(0,0,0,0.10)"
            strokeWidth="1"
          />
        </svg>

        <div className="user-bottom-nav-menu">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/user"}
                className={({ isActive }) =>
                  [
                    "user-bottom-nav-item",
                    item.isMain ? "user-bottom-nav-item-main" : "",
                    isActive ? "active" : "",
                  ].join(" ")
                }
              >
                {item.isMain ? (
                  <span className="user-bottom-nav-action">
                    <Icon size={34} strokeWidth={2.4} />
                  </span>
                ) : (
                  <>
                    <Icon size={25} strokeWidth={2.1} />
                    <span className="user-bottom-nav-label">{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      <style>
        {`
          .user-bottom-nav {
            position: fixed;
            left: 0;
            right: 0;
            bottom: 0;
            z-index: 1030;
            width: 100%;
            height: 92px;
            background: transparent;
          }

          .user-bottom-nav-shape {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 92px;
            display: block;
            pointer-events: none;
          }

          .user-bottom-nav-menu {
            position: relative;
            z-index: 2;
            height: 92px;
            display: grid;
            grid-template-columns: repeat(5, 1fr);
            align-items: center;
            padding: 20px 10px 10px;
          }

          .user-bottom-nav-item {
            min-width: 0;
            height: 58px;
            color: #252a2e;
            text-decoration: none;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 5px;
            font-size: 12px;
            font-weight: 500;
            -webkit-tap-highlight-color: transparent;
            transition: color 0.18s ease, transform 0.18s ease;
          }

          .user-bottom-nav-item.active {
            color: #0d6efd;
            font-weight: 600;
          }

          .user-bottom-nav-item:active {
            transform: scale(0.96);
          }

          .user-bottom-nav-label {
            max-width: 74px;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
            line-height: 1.1;
          }

          .user-bottom-nav-item-main {
            justify-content: flex-start;
          }

          .user-bottom-nav-action {
            width: 64px;
            height: 64px;
            margin-top: -32px;
            border-radius: 999px;
            background: #0d6efd;
            color: #ffffff;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          @media (max-width: 380px) {
            .user-bottom-nav,
            .user-bottom-nav-shape,
            .user-bottom-nav-menu {
              height: 88px;
            }

            .user-bottom-nav-menu {
              padding: 18px 6px 8px;
            }

            .user-bottom-nav-item {
              font-size: 11px;
            }

            .user-bottom-nav-action {
              width: 64px;
              height: 64px;
              margin-top: -50px;
              border-width: 7px;
            }
          }
        `}
      </style>
    </>
  );
}
