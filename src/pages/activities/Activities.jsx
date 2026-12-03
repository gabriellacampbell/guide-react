import {useState, useEffect, useRef} from "react"
import PageHero from "../../components/pagehero/PageHero";
import activitiesHero from "./images/activitiesHeroImg.png";
import ActivityCard from "../../components/activityCard/ActivityCard"
import AddActivity from "../../components/addActivity/AddActivity"
import EditActivity from "../../components/editActivity/EditActivity"
import "./Activities.css";

const serverURL = "https://thegamecockguide-backend-m1fk.onrender.com"

const Activities = () =>{
    const [activities, setActivities] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [editingActivity, setEditingActivity] = useState(null)
    const [result, setResult] = useState("")
    const [busy, setBusy] = useState(false)
    const formSection = useRef(null)    
    useEffect(() => {
        let cancelled = false

 const getActivities = async () =>{
            try {
                const response = await fetch(serverURL + "/api/activities")

                if(!response.ok){
                    throw new Error("Could not load activities")
                }

                const data = await response.json()

                if(!cancelled){
                    setActivities(data)
                }
            } catch(error) {
                if(!cancelled){
                    setError("Activities could not be loaded. Please try again later.")
                }
            } finally {
                if(!cancelled){
                    setLoading(false)
                }
            }
        }

        getActivities()

        return () =>{
            cancelled = true
        }
    }, [])

    useEffect(() => {
        if(editingActivity && formSection.current){
            formSection.current.scrollIntoView({
                behavior: "smooth",
                block: "start"
            })
        }
    }, [editingActivity])

    const addActivity = (activity) =>{
        setActivities((previousActivities) => [
            ...previousActivities,
            activity
        ])
    }
     const startEdit = (activity) =>{
        if(busy){
            return
        }

        setResult("")
        setEditingActivity(activity)
    }

    const cancelEdit = () =>{
        setEditingActivity(null)
        setResult("")
    }

    const updateActivity = (updatedActivity) =>{
        setActivities((previousActivities) =>
            previousActivities.map((activity) => {
                if(activity._id === updatedActivity._id){
                    return updatedActivity
                }

                return activity
            })
        )

        setEditingActivity(null)
        setResult("Activity updated successfully!")
    }

    const deleteActivity = async (activity) =>{
        if(busy){
            return
        }

        const confirmed = window.confirm(
            'Delete "' + activity.name + '"?'
        )

        if(!confirmed){
            return
        }

        setBusy(true)
        setResult("Deleting activity...")

        try {
            const response = await fetch(
                serverURL + "/api/activities/" + activity._id,
                {
                    method: "DELETE"
                }
            )

            const data = await response.json()

            if(response.status !== 200){
                setResult(data.message || "The activity could not be deleted.")
                return
            }

            setActivities((previousActivities) =>
                previousActivities.filter((item) =>
                    item._id !== activity._id
                )
            )

            if(editingActivity && editingActivity._id === activity._id){
                setEditingActivity(null)
            }

            setResult("Activity deleted successfully!")
        } catch(error) {
            setResult("Unable to delete the activity. Please try again.")
        } finally {
            setBusy(false)
        }
    }

    return(

        <main>
            <PageHero
                image={activitiesHero}
                title="Columbia, SC Activities"
                description="There’s always something to do in Columbia! 
                Whether you’re looking for a relaxing afternoon outdoors, 
                a fun night with friends, a new place to eat, 
                or something completely different, there’s plenty to explore both on and off campus. 
                Discover some of the best activities, hidden gems, 
                and favorite spots around the University of South Carolina and the Columbia area, 
                and find your next adventure!"
            />

            <section id="activities-list" aria-label="Activities">
                {loading && <p role="status">Loading activities...</p>}
                {error && <p role="alert">{error}</p>}

                <div className="activities-grid">
                    {activities.map((activity) => (
                        <ActivityCard
                            key={activity._id}
                            activity={activity}
                            image={serverURL + activity.image}
                            onEdit={startEdit}
                            onDelete={deleteActivity}
                            busy={busy}
                        />
                    ))}
                </div>
            </section>
             <p className="activities-feedback" role="status">
                {result}
            </p>

              {!loading && !error && (
                 <div ref={formSection}>
                    {editingActivity ? (
                        <EditActivity
                            key={editingActivity._id}
                            activity={editingActivity}
                            serverURL={serverURL}
                            onUpdate={updateActivity}
                            onCancel={cancelEdit}
                            busy={busy}
                            onBusyChange={setBusy}
                        />
                    ) : (
                        <AddActivity
                            serverURL={serverURL}
                            onAdd={addActivity}
                        />
                    )}
                </div>
            )}
        </main>
    )
}

export default Activities