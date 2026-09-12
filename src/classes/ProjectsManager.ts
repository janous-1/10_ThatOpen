import { IProject, Project } from "./Project"

export class ProjectsManager {
    list: Project[] = []
    currentProject: Project | null = null

    // Callbacks para comunicar la creación/eliminación a React y actualizar el estado
    onProjectCreated = (project: Project) => {}
    onProjectDeleted = (id: string) => {}

    // Filtro mejorado: ignora mayúsculas y minúsculas
    filterProjects(value: string) {
        return this.list.filter((project) => {
            return project.name.toLowerCase().includes(value.toLowerCase())
        })
    }

    newProject(data: IProject, id?: string) {
        // 1. Validación de longitud mínima 
        if (data.name.length < 5) {
            throw new Error("The project name must contain at least 5 characters.")
        }      
        
        // 2. Validación de nombres duplicados 
        const projectNames = this.list.map((project) => project.name)
        const nameInUse = projectNames.includes(data.name)
        if (nameInUse) {
            throw new Error(`A project with the name "${data.name}" already exists`)
        }

        // 3. Creación e inyección
        const project = new Project(data, id)
        this.list.push(project)
        
        // Notificamos a React para que actualice la interfaz
        this.onProjectCreated(project) 
        
        return project
    }

    getProject(id: string) {
        return this.list.find((p) => p.id === id)
    }

    getProjectByName(name: string) {
        return this.list.find((project) => project.name === name)
    }

    getTotalCost() {
        return this.list.reduce((total, project) => total + project.cost, 0)
    }

    deleteProject(id: string) {
        const project = this.getProject(id)
        if (!project) { return }
        
        const remaining = this.list.filter((project) => project.id !== id)
        this.list = remaining
        
        // Notificamos a React para que refresque la lista de tarjetas
        this.onProjectDeleted(id)
    }

    // Exportación e Importación de archivos (Uso legítimo de DOM API para archivos)
    exportToJSON(fileName: string = "projects") {
        const json = JSON.stringify(this.list, null, 2)
        const blob = new Blob([json], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = fileName
        a.click()
        URL.revokeObjectURL(url)
    }
  
    importFromJSON() {
        const input = document.createElement('input')
        input.type = 'file'
        input.accept = 'application/json'
        const reader = new FileReader()
        
        reader.addEventListener("load", () => {
            const json = reader.result
            if (!json) { return }
            const projects: IProject[] = JSON.parse(json as string)
            for (const project of projects) {
                try {
                    this.newProject(project)
                } catch (error) {
                    console.error(error)
                }
            }
        })
        
        input.addEventListener('change', () => {
            const filesList = input.files
            if (!filesList || filesList.length === 0) { return }
            reader.readAsText(filesList[0])
        })
        
        input.click()
    }
}