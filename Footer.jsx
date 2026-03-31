export default function Footer() {
  return (
    <footer className="footer-section">
      <div className="container text-center">
        <h4 className="mb-2">EventCraft</h4>
        <p className="mb-4">Ahmedabad’s premier event booking platform in INR.</p>
        <div className="mb-3">
          <a className="social-icon" href="#" aria-label="Email">
            <i className="fa-solid fa-envelope" />
          </a>
          <a className="social-icon" href="#" aria-label="Instagram">
            <i className="fa-brands fa-instagram" />
          </a>
          <a className="social-icon" href="#" aria-label="Twitter">
            <i className="fa-brands fa-x-twitter" />
          </a>
        </div>
        <small>© {new Date().getFullYear()} EventCraft. All rights reserved.</small>
      </div>
    </footer>
  );
}
