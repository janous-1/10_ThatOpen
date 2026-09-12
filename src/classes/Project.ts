import { v4 as uuidv4 } from 'uuid'

export type ProjectStatus = "pending" | "active" | "finished"
export type UserRole = "architect" | "engineer" | "developer"
export type ToDoStatus = "Pending" | "Active" | "Done"

export interface IToDo {
    id: string
    text: string
    status: ToDoStatus
}

export interface IProject {
    name: string
    description: string
    status: ProjectStatus
    userRole: UserRole
    finishDate: Date
    cost?: number
    progress?: number
    todos?: IToDo[] 
}

export class Project implements IProject {
    name: string
    description: string
    status: ProjectStatus
    userRole: UserRole
    finishDate: Date
    todos: IToDo[] = [] 

    cost: number = 0
    progress: number = 0
    id: string
    iconColor: string

    // Añadimos el parámetro opcional 'id' para cuando Firebase nos entregue uno
    constructor(data: IProject, id: string = uuidv4()) {
        // 1. Asignación explícita: Más segura y amigable con TypeScript que un bucle for...in
        this.name = data.name;
        this.description = data.description;
        this.status = data.status;
        this.userRole = data.userRole;
        this.cost = data.cost || 0;
        this.progress = data.progress || 0;
        
        // 2. Manejo de la fecha a prueba de fallos (ideal para JSON o Firebase)
        if (typeof data.finishDate === "string") {
            this.finishDate = new Date(data.finishDate);
        } else {
            this.finishDate = data.finishDate;
        }
        
        // 3. Asignación del ID (Nuevo o proveniente de Firebase)
        this.id = id;
        
        // 4. Carga de To-Dos si existen
        if (data.todos) {
            this.todos = data.todos;
        }
        
        // 5. Lógica interna: Generación de color estático para el ícono
        const colors = ["#B1BBD8", "#7284B8", "#46578B", "#D8B1C5", "#B87296", "#8B466A"];
        this.iconColor = colors[Math.floor(Math.random() * colors.length)];
    }
}