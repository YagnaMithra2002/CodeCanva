import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';

export default function Layout({ children, navbarVariant = 'light', showFooter = true }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar variant={navbarVariant} />
      <main className="flex-1">{children}</main>
      {showFooter && <Footer />}
    </div>
  );
}
