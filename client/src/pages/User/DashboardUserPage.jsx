import { HomeIcon, UserIcon, SettingsIcon } from "lucide-react";

export default function DashboardUserPage() {
  return (
    <div className="vh-100 d-flex bg-danger flex-column justify-content-start">
      <main>
        
      </main>
      <nav className="my-mobile-nav-container">
        <ul className="d-flex justify-content-around py-2 mb-0">
          <li className="d-flex flex-column align-items-center">
            <a href="#" className="d-flex flex-column align-items-center text-decoration-none">
              <HomeIcon />
              Home
            </a>
          </li>
          <li className="d-flex flex-column align-items-center">
            <a href="#" className="d-flex flex-column align-items-center text-decoration-none">
              <UserIcon />
              Profile
            </a>
          </li>
          <li className="d-flex flex-column align-items-center">
            <a href="#" className="d-flex flex-column align-items-center text-decoration-none">
              <SettingsIcon />
              Settings
            </a>
          </li>
        </ul>
      </nav>
    </div>
  );
}
