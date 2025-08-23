# backend/Dockerfile

# Use a highly specific and recent version of the Node 20 Alpine image
FROM node:20.5.1-alpine3.20

# Manually update the OS packages to install the latest security patches
RUN apk update && apk upgrade

# Set the working directory in the container
WORKDIR /usr/src/app

# Copy package.json and package-lock.json to the working directory
COPY package*.json ./

# Install any needed packages
RUN npm install

# Bundle app source
COPY . .

# Make port 3000 available to the world outside this container
EXPOSE 3000

# Define the command to run your app
CMD [ "node", "server.js" ]