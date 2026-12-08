import { Head, Link, usePage } from "@inertiajs/react";
import {
    LogOut,
    ArrowUpRight,
    Flower2,
    Users,
    Armchair,
    MessageCircle,
} from "lucide-react";
export default function AdminLayout({ title, children }) {
    const { props, url } = usePage();
    const { links, flash } = props;
    const tabs = [
        {
            href: links.index,
            label: "Guest list",
            icon: Users,
            active: url.startsWith("/admin/invitees"),
        },
        {
            href: links.tables,
            label: "Seating plan",
            icon: Armchair,
            active: url.startsWith("/admin/tables"),
        },
        {
            href: links.message,
            label: "WhatsApp message",
            icon: MessageCircle,
            active: url.startsWith("/admin/message"),
        },
    ];
    return (
        <div className="admin-shell">
            <Head title={title} />
            <header className="admin-header">
                <Link className="admin-brand" href={links.index}>
                    <Flower2 size={25} />
                    <span>
                        With love<small>THE INVITATION STUDIO</small>
                    </span>
                </Link>
                <nav>
                    <Link href={links.home} className="text-link">
                        View design <ArrowUpRight size={15} />
                    </Link>
                    <Link
                        href={links.logout}
                        as="button"
                        method="post"
                        className="icon-button"
                        aria-label="Sign out"
                    >
                        <LogOut size={18} />
                    </Link>
                </nav>
            </header>
            <nav className="admin-tabs" aria-label="Admin sections">
                {tabs.map(({ href, label, icon: Icon, active }) => (
                    <Link
                        key={label}
                        href={href}
                        className={`admin-tab${active ? " active" : ""}`}
                        aria-current={active ? "page" : undefined}
                    >
                        <Icon size={15} aria-hidden="true" />
                        {label}
                    </Link>
                ))}
            </nav>
            <main className="admin-main">
                {flash?.success && (
                    <div className="notice" role="status">
                        {flash.success}
                    </div>
                )}
                {children}
            </main>
            <footer className="admin-footer">
                A thoughtful beginning to your beautiful day.
            </footer>
        </div>
    );
}
