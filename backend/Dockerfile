# Étape 1 : Build du projet avec Maven
FROM maven:3.9.3-eclipse-temurin-17 AS build
WORKDIR /app

# Copier les fichiers Maven et pré-télécharger les dépendances
COPY pom.xml mvnw ./
COPY .mvn .mvn
RUN mvn -B -q dependency:go-offline

# Copier le code source et compiler
COPY src ./src
RUN mvn -B -q package -DskipTests

# Étape 2 : Image d'exécution allégée
FROM eclipse-temurin:17-jdk
WORKDIR /app

# Copier le jar compilé depuis l'étape précédente
COPY --from=build /app/target/*.jar app.jar

# Exposer le port du backend
EXPOSE 8080

# Démarrer l'application
ENTRYPOINT ["java", "-jar", "app.jar"]
