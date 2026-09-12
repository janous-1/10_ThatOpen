import * as React from "react"
import * as Router from 'react-router-dom';
import * as Firestore from "firebase/firestore";
import { IProject, Project } from "../classes/Project"; 
import { ProjectsManager } from "../classes/ProjectsManager";
import { ProjectCard } from "./ProjectCard"
import { SearchBox } from "./SearchBox";
import { getCollection } from "../firebase";
import { ProjectsForm } from "./ProjectsForm";

interface Props {
  projectsManager: ProjectsManager
}

const projectsCollection = getCollection<IProject>("projects")

export function ProjectsPage(props : Props) {
    const [projects, setProjects] = React.useState<Project[]>(props.projectsManager.list)
    const [errorMessage, setErrorMessage] = React.useState("Error message goes here.")
    
    props.projectsManager.onProjectCreated = () => {setProjects([...props.projectsManager.list])}

    const getFirestoreProjects = async () => {
        try {
            const firebaseProjects = await Firestore.getDocs(projectsCollection)
            for (const doc of firebaseProjects.docs) {
                const data = doc.data()
                
                try {
                    let validDate = new Date();
                    const firestoreDate = data.finishDate as any; 

                    if (firestoreDate && typeof firestoreDate.toDate === 'function') {
                        validDate = firestoreDate.toDate(); 
                    } else if (firestoreDate) {
                        validDate = new Date(firestoreDate); 
                    }

                    const projectData: IProject = {
                        ...data,
                        finishDate: validDate
                    };
                    
                    const newProj = props.projectsManager.newProject(projectData)
                    if (newProj) {
                        newProj.id = doc.id
                    }
                } catch (error) {
                    console.warn(`Se omitió el proyecto de Firebase con ID ${doc.id}:`, error)
                }
            }
        } catch (error) {
            console.error("Error al traer los datos de Firebase:", error)
        }
    }

    React.useEffect(() => {
        getFirestoreProjects()
    }, [])

    const projectCards = projects.map((project) => {
        return (
            <Router.Link to={`/project/${project.id}`} key={project.id} style={{ textDecoration: "none", color: "inherit" }}>
                <ProjectCard project={project}  />
            </Router.Link>
        )
    })        

    React.useEffect(() => {
        console.log("Projects state updated", projects)
    }, [])

    function toggleModal(id: string) {
        const modal = document.getElementById(id);
        if (modal && modal instanceof HTMLDialogElement) {
            if (modal.open) {
                modal.close();
            } else {
                modal.showModal();
            }
        } else {
            console.warn("The provided modal wasn't found. ID:", id)
        }
    }

    const onNewProjectClick = () => {
        toggleModal("new-project-modal")
    }

    const onCloseErrorClick = () => {
        toggleModal("error-modal")
    }

    const onExportProjectsClick = () => {
        props.projectsManager.exportToJSON()
    }

    const onImportProjectsClick = () => {
        props.projectsManager.importFromJSON()
    }

    const onProjectSearch = (value: string) => {
        setProjects(props.projectsManager.filterProjects(value))
    }

    return (
        <div className="page" id="projects-page">
            <dialog id="new-project-modal">
                <ProjectsForm 
                    projectsManager={props.projectsManager}
                    onClose={() => toggleModal("new-project-modal")}
                    onSuccess={() => console.log("Proyecto creado exitosamente")}
                    onError={(err) => {
                        setErrorMessage(err);
                        toggleModal("error-modal");
                    }}
                />
            </dialog>

            <dialog id="error-modal">
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 20 }}>
                    <span className="material-icons-round icon-red" style={{ fontSize: 48, marginBottom: 15 }}>
                        error_outline
                    </span>
                    <h2 style={{ marginBottom: 10 }}>Oops!</h2>
                    <p id="error-message">{errorMessage}</p>
                    <div style={{ display: "flex", justifyContent: "center", marginTop: 25 }}>
                        <button type="button" id="close-error-btn" className="btn-secondary" onClick={onCloseErrorClick}>
                            Close
                        </button>
                    </div>
                </div>
            </dialog>

            <header>
                <h2>Projects</h2>
                <SearchBox onChange={(value) => onProjectSearch(value)}/>
                <div style={{ display: "flex", alignItems: "center", columnGap: 15 }}>
                    <span id="import-projects-btn" className="material-icons-round action-icon" onClick={onImportProjectsClick}>
                        file_upload
                    </span>
                    <span id="export-projects-btn" className="material-icons-round action-icon" onClick={onExportProjectsClick}>
                        file_download
                    </span>
                    <button id="new-project-btn" onClick={onNewProjectClick}>
                        <span className="material-icons-round">add</span>New Project
                    </button>
                </div>
            </header>
            <div id="projects-list-box">
                { projects.length > 0 ? (
                    <div id="projects-list">
                        {projectCards}
                    </div>
                ) : (
                    <div 
                        style={{ 
                            display: "flex", 
                            flexDirection: "column", 
                            alignItems: "center", 
                            justifyContent: "center", 
                            padding: "50px", 
                            backgroundColor: "#202124", 
                            borderRadius: "10px", 
                            border: "2px dashed #404040",
                            marginTop: "20px"
                        }}
                    >
                        <span 
                            className="material-icons-round" 
                            style={{ fontSize: "48px", color: "#969696", marginBottom: "15px" }}
                        >
                            apartment
                        </span>
                        <p style={{ color: "#969696", fontSize: "18px", fontWeight: "bold" }}>
                            There are no projects to display!
                        </p>
                        <p style={{ color: "gray", fontSize: "14px", marginTop: "5px" }}>
                            Click on "+ New Project" to get started.
                        </p>
                    </div>
                )}
            </div>
        </div>        
    )
}