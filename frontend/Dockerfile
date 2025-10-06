# Stage 1: Build React
FROM node:18 AS builder
WORKDIR /app

# Copier les fichiers package.json et installer les dépendances
COPY package*.json ./
RUN npm install

# Copier tout le reste du code
COPY . .
RUN npm run build

# Stage 2: Serve React via Nginx
FROM nginx:alpine

# Copier le build React depuis le stage précédent
COPY --from=builder /app/build /usr/share/nginx/html

# Copier la config Nginx
# Attention : le chemin ici doit être relatif au contexte du build
COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf

# Exposer le port 80
EXPOSE 80

# Lancer Nginx
CMD ["nginx", "-g", "daemon off;"]
