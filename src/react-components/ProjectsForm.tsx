import * as React from "react";
import * as Firestore from "firebase/firestore";
import { IProject, ProjectStatus, UserRole } from "../classes/Project";
import { ProjectsManager } from "../classes/ProjectsManager";
import { getCollection } from "../firebase";

interface Props {
    projectsManager: ProjectsManager;
    onClose: () => void; // Función para cerrar el modal desde el componente padre
    onSuccess: (message?: string) => void; // Función para refrescar la lista o avisar éxito
    onError: (error: string) => void; // Función para disparar el modal de error del padre
}

const projectsCollection = getCollection<IProject>("projects");

export function ProjectsForm(props: Props) {
    
    const onProjectFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault(); 
        const form = e.currentTarget;
        const formData = new FormData(form);
        
        const projectData: IProject = {
            name: formData.get("name") as string,
            description: formData.get("description") as string,
            status: formData.get("status") as ProjectStatus,
            userRole: formData.get("userRole") as UserRole,
            finishDate: new Date(formData.get("finishDate") as string)
        };
        
        try {
            // Guardamos en Firebase
            const docRef = await Firestore.addDoc(projectsCollection, projectData);
            
            // Creamos localmente
            const project = props.projectsManager.newProject(projectData);
            if (project) {
                project.id = docRef.id;
            }
            
            form.reset();
            props.onSuccess(); // Avisamos que todo salió bien
            props.onClose();   // Cerramos el modal
            
        } catch (err) {
            if (err instanceof Error) {
                props.onError(err.message);
            } else {
                props.onError("Ocurrió un error al crear el proyecto.");
            }
        }
    };

    return (
        <form id="new-project-form" onSubmit={onProjectFormSubmit}>
            <h2>New Project</h2>
            <div className="input-list">
                <div className="form-field-container">
                    <label><span className="material-icons-round">apartment</span>Name</label>
                    <input name="name" id="name" type="text" placeholder="Project's name" required />
                    <p style={{ color: "gray", fontSize: "var(--font-sm)", marginTop: 5, fontStyle: "italic" }}>TIP: Give it a short name</p>
                </div>
                <div className="form-field-container">
                    <label><span className="material-icons-round">subject</span>Description</label>
                    <textarea name="description" id="description" cols={30} rows={5} placeholder="Give your project a nice description! So people is jealous about it." required></textarea>
                </div>
                <div className="form-field-container">
                    <label><span className="material-icons-round">person</span>Role</label>
                    <select name="userRole" id="userRole">
                        <option value="architect">Architect</option>
                        <option value="engineer">Engineer</option>
                        <option value="developer">Developer</option>
                    </select>
                </div>
                <div className="form-field-container">
                    <label><span className="material-icons-round">not_listed_location</span>Status</label>
                    <select name="status" id="status">
                        <option value="pending">Pending</option>
                        <option value="active">Active</option>
                        <option value="finished">Finished</option>
                    </select>
                </div>
                <div className="form-field-container">
                    <label><span className="material-icons-round">calendar_month</span>Finish Date</label>
                    <input name="finishDate" id="finishDate" type="date" required />
                </div>
                <div style={{ display: "flex", margin: "10px 0px 10px auto", columnGap: 10 }}>
                    <button type="button" className="btn-secondary" onClick={props.onClose}>
                        Cancel
                    </button>
                    <button type="submit" id="accept-project-btn">
                        Accept
                    </button>
                </div>
            </div>
        </form>
    );
}