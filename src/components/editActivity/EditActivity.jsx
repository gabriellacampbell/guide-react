import {useState} from "react"
import Joi from "joi"
import "../addActivity/AddActivity.css"

const activitySchema = Joi.object({
    name: Joi.string().trim().min(3).max(80).required(),
    description: Joi.string().trim().min(10).max(1000).required(),
    link: Joi.string().trim().uri({
        scheme: ["http", "https"]
    }).max(2048).required()
}).required()

const EditActivity = ({
    activity, serverURL, onUpdate, onCancel, busy, onBusyChange
}) =>{
    const [result, setResult] = useState("")
    const onSubmit = async (event) =>{
        event.preventDefault()

        if(busy){
            return
        }
        setResult("")

        const formData = new FormData(event.currentTarget)
        const validation = activitySchema.validate({
            name: formData.get("name"),
            description: formData.get("description"),
            link: formData.get("link")
        })

        if(validation.error){
            setResult(validation.error.details[0].message)
            return
        }

        const image = formData.get("img")

        if(image && image.name){
            const allowedTypes = [
                "image/jpeg",
                "image/png",
                "image/webp"
            ]

            if(!allowedTypes.includes(image.type)){
                setResult("Please choose a JPG, PNG, or WebP image.")
                return
            }

            if(image.size > 5 * 1024 * 1024){
                setResult("Your image must be 5 MB or smaller.")
                return
            }
        } else {
            formData.delete("img")
        }

        formData.set("name", validation.value.name)
        formData.set("description", validation.value.description)
        formData.set("link", validation.value.link)

        onBusyChange(true)
        setResult("Saving your changes...")

        try {
            const response = await fetch(
                serverURL + "/api/activities/" + activity._id,
                {
                    method: "PUT",
                    body: formData
                }
            )

            const data = await response.json()

            if(response.status !== 200){
                setResult(data.message || "The activity could not be updated.")
                return
            }
            onUpdate(data)
        } catch(error) {
            setResult("Unable to save your changes. Please try again.")
        } finally {
            onBusyChange(false)
        }
    }

    return(
        <section className="add-activity">
            <div className="add-activity-heading">
                <h2>Edit Your Activity</h2>
                <p>
                    Update the information below.
                    Leave the picture field empty to keep the current image.
                </p>
            </div>

            <form onSubmit={onSubmit} noValidate>
                <fieldset disabled={busy}>
                    <div className="add-activity-grid">
                        <div>
                            <label htmlFor="edit-activity-name">
                                Activity Name
                            </label>
                            <input
                                type="text"
                                id="edit-activity-name"
                                name="name"
                                defaultValue={activity.name}
                                required
                            />
                            <small>3–80 characters</small>
                        </div>

                        <div>
                            <label htmlFor="edit-activity-link">
                                Website
                            </label>
                            <input
                                type="text"
                                inputMode="url"
                                id="edit-activity-link"
                                name="link"
                                defaultValue={activity.link}
                                required
                            />
                            <small>A full HTTP or HTTPS address</small>
                        </div>

                        <div className="add-activity-full">
                            <label htmlFor="edit-activity-description">
                                Description
                            </label>
                            <textarea
                                id="edit-activity-description"
                                name="description"
                                defaultValue={activity.description}
                                required
                            ></textarea>
                            <small>10–1,000 characters</small>
                        </div>

                        <div className="add-activity-full">
                            <p>Current Picture</p>
                            <img
                                className="edit-activity-current-image"
                                src={serverURL + activity.image}
                                alt={activity.name}
                            />

                            <label htmlFor="edit-activity-image">
                                Replacement Picture — Optional
                            </label>
                            <input
                                type="file"
                                id="edit-activity-image"
                                name="img"
                                accept="image/jpeg,image/png,image/webp"
                            />
                            <small>
                                JPG, PNG, or WebP. Maximum 5 MB.
                            </small>
                        </div>
                    </div>

                    <div className="edit-activity-actions">
                        <button type="submit">
                            {busy ? "Please wait..." : "Save Changes"}
                        </button>

                        <button
                            type="button"
                            className="edit-activity-cancel"
                            onClick={onCancel}
                        >
                            Cancel
                        </button>
                    </div>
                </fieldset>

                <p className="add-activity-result" role="status">
                    {result}
                </p>
            </form>
        </section>
    )
}

export default EditActivity