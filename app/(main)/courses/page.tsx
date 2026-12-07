import { SpeakButton } from "@/components/speak-button";
import { getCourses, getUserProgress } from "@/db/queries";
import { List } from "./list";

const CoursesPage = async () => {
    const coursesData = getCourses();
    const userProgressData = getUserProgress();

    const [
        courses,
        userProgress
    ] = await Promise.all([
        coursesData,
        userProgressData
    ]);

    return (
        <div className="h-full max-w-[912px] px-3 mx-auto">
        <div className="flex items-center gap-x-3">
            <h1 className="text-3xl font-bold text-edu-ink">
                Escolha uma etapa
            </h1>
            <SpeakButton size="lg" text="Escolha uma etapa. Toque na figura para começar." />
        </div>
        <p className="mt-2 text-lg text-edu-ink/70">Toque na figura para começar.</p>
        <List
        courses={courses}
        activeCourseId={userProgress?.activeCourseId}
        />
        </div>
    );
};


export default CoursesPage;