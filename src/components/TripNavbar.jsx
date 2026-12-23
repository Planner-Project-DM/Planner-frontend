import TabButton from './TabButton';
export default function TripNavbar({activeMark, setActiveMark, activeTrip}) {

    return (
        <main className={"bg-bg-card w-full h-auto lg:h-full flex flex-row lg:flex-col shadow-[0_-5px_15px_rgba(0,0,0,0.1)] lg:shadow-none"}>
            <div className={"lg:px-6 lg:pt-6 lg:pb-2 flex flex-row lg:flex-col lg:gap-4 lg:flex-1 lg:min-h-0 w-full items-center"}>
                <h1 className={"hidden lg:flex justify-center text-xl items-center text-text-main shrink-0"}>ZAKŁADKI</h1>
                <hr className={"hidden lg:block border w-full shrink-0"}/>
                <div className={"lg:flex-1 lg:min-h-0 w-full flex items-center lg:items-stretch"}>
                    <div className={"flex flex-row lg:flex-col gap-2 lg:gap-3 overflow-y-auto [&::-webkit-scrollbar]:hidden [&>*]:shrink-0 lg:[&>*]:grow lg:[&>*]:max-h-20 p-3 lg:p-0 w-full"}>
                        <TabButton label="Mapa" tabName="map" activeMark={activeMark} setActiveMark={setActiveMark} />
                        <TabButton label="Harmonogram" tabName="dayschedule" activeMark={activeMark} setActiveMark={setActiveMark} />
                        <TabButton label="Notatki" tabName="notes" activeMark={activeMark} setActiveMark={setActiveMark} />
                        <TabButton label="Fundusze" tabName="funds" activeMark={activeMark} setActiveMark={setActiveMark} />
                        <TabButton label="Przewodnik" tabName="stay" activeMark={activeMark} setActiveMark={setActiveMark} />
                        <TabButton label="Pogoda" tabName="weather" activeMark={activeMark} setActiveMark={setActiveMark} />
                        <TabButton label="Podsumowanie" tabName="summary" activeMark={activeMark} setActiveMark={setActiveMark} />
                    </div>
                </div>
                <hr className={"hidden lg:block border w-full shrink-0"}/>
            </div>
            <div className={"hidden lg:flex flex-col justify-center items-center gap-2 shrink-0 pb-6 px-4"}>
                <p className={"text-2xl text-text-main"}>Podróż:</p>
                <div className={"text-xl p-1 break-words max-w-[200px] text-center text-text-main line-clamp-2"}>
                    {activeTrip?.name || "Brak aktywnej podróży" }
                </div>
            </div>
        </main>
    )
}