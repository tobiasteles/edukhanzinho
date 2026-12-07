import { MobileHeader } from "@/components/mobile-header";
import { MobileNav } from "@/components/mobile-nav";
import { Sidebar } from "@/components/sidebar";

type Props = {
    children: React.ReactNode;
}

const MainLayout = ({ children }: Props) => {
     return (
        <>
        <MobileHeader />
        <Sidebar className="hidden lg:flex" />
          <main className="lg:pl-[256px] h-full pt-[56px] pb-24 lg:pt-0 lg:pb-0">  
            <div className="max-w-[1056px] mx-auto pt-6 h-full">
                {children}
            </div>
            </main>
        <MobileNav />
        </>
     )
}

export default MainLayout;