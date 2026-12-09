type Props = {
    children: React.ReactNode;
}

const LessonLayout = ({
    children,
}: Props) => {
return (
    <div className="flex h-dvh flex-col">
       <div className="flex min-h-0 w-full flex-1 flex-col">
    {children}
       </div>
    </div>
)
}

export default LessonLayout;