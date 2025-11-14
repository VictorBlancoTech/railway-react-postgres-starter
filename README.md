# SaaS Todo Application

Una aplicación SaaS completa de gestión de tareas con autenticación propia, diseño moderno y panel de administración.

## Características

### ✅ Autenticación y Autorización
- Sistema de autenticación propio con JWT
- Registro y login de usuarios
- Protección de rutas
- Roles de usuario (user, admin)

### ✅ Gestión de Tareas
- Crear, completar y eliminar tareas
- Interfaz moderna y responsiva
- Estadísticas en tiempo real
- Diseño intuitivo

### ✅ Panel de Administración
- Gestión de usuarios
- Control de suscripciones
- Métricas y estadísticas
- Panel de control completo

### ✅ Suscripciones SaaS
- Planes: Free, Pro, Enterprise
- Gestión de estados de suscripción
- Sistema de permisos por nivel

### ✅ Tecnologías Modernas
- React 19 con TypeScript
- Express.js backend
- PostgreSQL database
- Tailwind CSS para estilos
- Zustand para estado
- React Router para navegación

## Instalación

1. **Clona el repositorio**
```bash
git clone <tu-repositorio>
cd saas-todo-app
```

2. **Instala dependencias**
```bash
npm install
```

3. **Configura la base de datos PostgreSQL**
- Crea una base de datos llamada `saas_todo`
- Actualiza la conexión en el archivo `.env`

4. **Configura las variables de entorno**
```bash
cp .env.example .env
# Edita .env con tus configuraciones
```

5. **Inicia el servidor backend**
```bash
npm run server
```

6. **Inicia el frontend (en otra terminal)**
```bash
npm run dev
```

## Credenciales de Prueba

### Usuario Administrador
- Email: `admin@saas.com`
- Contraseña: `admin123`

### Usuario Regular
- Regístrate con tu email para crear un usuario regular

## Estructura del Proyecto

```
src/
├── components/          # Componentes React
│   ├── ui/             # Componentes UI reutilizables
│   ├── AuthForm.tsx    # Formulario de autenticación
│   ├── Dashboard.tsx   # Dashboard principal
│   ├── AdminDashboard.tsx # Panel de administración
│   ├── Layout.tsx      # Layout principal
│   └── TodoList.tsx    # Lista de tareas
├── stores/             # Estado global con Zustand
│   └── authStore.ts    # Store de autenticación
├── lib/                # Utilidades
│   └── utils.ts        # Funciones auxiliares
└── main.tsx           # Punto de entrada React

api/
└── server-postgres.ts  # Servidor Express con PostgreSQL

db/
├── postgres.ts         # Configuración PostgreSQL
└── auth-postgres.ts    # Lógica de autenticación
```

## API Endpoints

### Autenticación
- `POST /api/auth/register` - Registro de usuarios
- `POST /api/auth/login` - Inicio de sesión
- `POST /api/auth/logout` - Cierre de sesión
- `GET /api/auth/me` - Información del usuario actual

### Tareas
- `GET /api/todos` - Obtener tareas del usuario
- `POST /api/todos` - Crear nueva tarea
- `PUT /api/todos/:id` - Actualizar estado de tarea
- `DELETE /api/todos/:id` - Eliminar tarea

### Administración
- `GET /api/admin/users` - Listar todos los usuarios (admin)
- `PUT /api/admin/users/:id/subscription` - Actualizar suscripción (admin)

## Desarrollo

### Scripts Disponibles

- `npm run dev` - Inicia el servidor de desarrollo Vite
- `npm run build` - Construye la aplicación para producción
- `npm run preview` - Previsualiza la build de producción
- `npm run server` - Inicia el servidor backend
- `npm start` - Inicia el servidor en producción

### Variables de Entorno

```env
# Database Configuration
DATABASE_URL=postgresql://usuario:contraseña@localhost:5432/saas_todo

# JWT Secret
JWT_SECRET=tu-secreto-jwt-aqui

# Server Configuration
PORT=3001
NODE_ENV=development
```

## Características de Seguridad

- Contraseñas hasheadas con bcrypt
- Tokens JWT con expiración
- Protección de rutas por autenticación
- Validación de entrada en el servidor
- CORS configurado apropiadamente

## Despliegue

### Railway (Recomendado)
1. Conecta tu repositorio a Railway
2. Configura las variables de entorno
3. Railway detectará automáticamente el proyecto
4. El despliegue será automático

### Otros Servicios
- Asegúrate de tener PostgreSQL disponible
- Configura las variables de entorno apropiadamente
- Construye el frontend con `npm run build`
- Inicia el servidor con `npm start`

## Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## Licencia

Este proyecto está bajo la Licencia MIT.