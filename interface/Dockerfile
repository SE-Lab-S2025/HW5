# interface/Dockerfile

# Use the official lightweight Nginx image
FROM nginx:stable-alpine

# Remove the default Nginx configuration file
RUN rm /etc/nginx/conf.d/default.conf

# Copy our custom configuration file from the host to the container
COPY nginx.conf /etc/nginx/nginx.conf