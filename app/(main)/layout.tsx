import { MobileHeader } from "@/components/mobile-header";
import { MobileNav } from "@/components/mobile-nav";
import { Sidebar } from "@/components/sidebar";
import { getTeacher } from "@/lib/professor";

import { getSessionUserId } from "@/lib/sessao";
import { redirect } from "next/navigation";

type Props = {
    children: React.ReactNode;
}

const MainLayout = async ({ children }: Props) => {
     // sessão vencida ou apagada (o cookie antigo ainda passa pelo middleware): volta para o código
     if (!(await getSessionUserId())) redirect("/entrar");

     // professor logado ganha um atalho para o painel (se o banco falhar, a criança nem percebe)
     const isTeacher = !!(await getTeacher().catch(() => null));

     return (
        <>
        <MobileHeader isTeacher={isTeacher} />
        <Sidebar className="hidden lg:flex" isTeacher={isTeacher} />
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