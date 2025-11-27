import Link from "next/link";
import {useRouter} from "next/router";
import {useContext} from "react";
import {AuthContext} from "@/components/AuthContext";
import LoginForm from "@/components/LoginForm";

export default function NavBar({links}) {
    const router = useRouter();
    const {user, logout} = useContext(AuthContext);


    const {pathname} = router || {};

    //Helper: checks if the current route matches href (active link)
    const isActive = (pathname) => router.pathname === pathname;

    return (
        <nav className="navbar">
            <ul>
                <li>
                    <Link
                        href="/"
                        className={isActive('/') ? 'active' : ''}
                        aria-current={isActive('/') ? 'page' : undefined}>
                        Home
                    </Link>
                </li>
                <li>
                    <Link
                        href="/about"
                        className={isActive('/about') ? 'active' : ''}
                        aria-current={isActive('/about') ? 'page' : undefined}>
                        About
                    </Link>
                </li>
                <li>
                    <Link
                        href="/blog"
                        className={isActive('/blog') ? 'active' : ''}
                        aria-current={isActive('/blog') ? 'page' : undefined}>
                        Blog (SSR)
                    </Link>
                </li>
                <li>
                    <Link
                        href="/blog-ssg"
                        className={isActive('/blog-ssg') ? 'active' : ''}
                        aria-current={isActive('/blog-ssg') ? 'page' : undefined}>
                        Blog (SSG + ISR)
                    </Link>
                </li>
                <li>
                    <Link
                        href="/blog-csr"
                        className={isActive('/blog-csr') ? 'active' : ''}
                        aria-current={isActive('/blog-csr') ? 'page' : undefined}>
                        Blog (CSR)
                    </Link>
                </li>
                <li>
                    <Link
                        href="/blog/author/John/page/1"
                        className={isActive('/blog/author') ? 'active' : ''}
                        aria-current={isActive('/blog/author') ? 'page' : undefined}>
                        Author (Route)
                    </Link>
                </li>

                {/* Authentication UI */}
                <li style={{marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '1rem'}}>
                    {user ? (
                        <>
                                <span style={{color: 'white', fontSize: '0.9rem'}}>
                                    Hello {user.email}
                                </span>

                            {user.role === 'admin' && (
                                <Link href={"/dashboard"} className="admin-link">
                                    Admin Panel
                                </Link>
                            )}
                            <button onClick={logout} style={{fontSize: '0.85rem', padding: '0.4rem 0.8rem'}}>
                                Logout
                            </button>

                        </>
                    ) : (
                        <LoginForm/>
                    )}
                </li>
            </ul>
        </nav>
    );
}