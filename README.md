Mis Tareas - Ionic & Angular Task Manager

Proyecto desarrollado como prueba técnica para **Accenture**. Es una aplicación móvil de gestión de tareas (To-Do List) que utiliza persistencia local y remota, con integración de configuraciones dinámicas mediante Firebase.

## 🚀 Características Principales

*   **Gestión de Tareas:** Crear, completar y eliminar tareas.
*   **Categorización Automática:** Sistema inteligente que crea categorías sobre la marcha y las elimina automáticamente cuando no tienen tareas asociadas.
*   **Remote Config:** Control dinámico de la interfaz (Filtro de categorías) gestionado desde la consola de Firebase.
*   **Diseño Multiplataforma:** Optimizado para Android y Web con componentes Standalone de Ionic.
*   **Persistencia Híbrida:** Uso de `@ionic/storage-angular` para datos locales y Firebase para configuración.

## 🛠️ Stack Tecnológico

*   **Frontend:** [Ionic Framework 8](https://ionicframework.com/), [Angular 18+](https://angular.io/) (Standalone Components).
*   **Backend & Config:** [Firebase](https://firebase.google.com/) (Remote Config, Firestore).
*   **Estado:** RxJS con `BehaviorSubject` para manejo reactivo de datos.
*   **Estilos:** SCSS con variables nativas de Ionic para modo oscuro/claro.

## 🏗️ Arquitectura y Buenas Prácticas

El proyecto sigue principios de **Clean Code** y una estructura modular:

1.  **Standalone Components:** Reducción de código boilerplate eliminando NgModules innecesarios.
2.  **Service Pattern:** La lógica de negocio y persistencia está centralizada en servicios (`TaskService`, `ConfigService`).
3.  **Observables (RxJS):** Flujo de datos asíncrono para una UI reactiva y eficiente.
4.  **IaC (Infrastructure as Code):** El despliegue y la configuración de recursos se gestionan de forma programática, facilitando la replicación de entornos de desarrollo y producción.

## 📦 Instalación y Configuración

```bash
npm install

npm tun start
```

## 📱 Compilación Nativa (Android)

```bash
# 1. Compilar el proyecto web
npx ng build

# 2. Sincronizar con Capacitor/Cordova
npx ionic cordova prepare android --no-build

# 3. Compilar APK (desde la raíz de la plataforma android)
cd platforms/android
.\gradlew.bat assembleDebug
```
