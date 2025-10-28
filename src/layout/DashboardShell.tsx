import React from "react";
import { SocketBridge } from "../features/sockets/SocketBridge";
import Header from "../components/ui/Header";


type DashboardShellProps = {
    children: React.ReactNode;
};

const DashboardShell: React.FC<DashboardShellProps> = ({ children }) => {
    return (
        <div className="min-h-screen flex flex-col bg-white dark:bg-[#0F1624] text-gray-900 dark:text-gray-100">
            {/* socket stays alive for any authenticated route */}
            <SocketBridge />

            {/* top nav */}
            <Header />

            {/* page content */}
            <main className="flex-1 p-6">
                {children}
            </main>
        </div>
    );
};

export default DashboardShell;
