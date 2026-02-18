
from flask import Flask, send_from_directory, make_response
import os
import mimetypes
from dotenv import load_dotenv

# Load variables from .env file to expose them to the application
load_dotenv()

app = Flask(__name__, static_folder='.')

# Essential: Map .tsx and .ts files to javascript MIME type so the browser/Babel can process them
mimetypes.add_type('application/javascript', '.tsx')
mimetypes.add_type('application/javascript', '.ts')

@app.route('/env-config.js')
def env_config():
    """
    Generates a dynamic script to bridge server-side environment variables 
    to the client-side browser context.
    """
    api_key = os.getenv('API_KEY', '')
    # Injects the key into the window.process object as expected by the Gemini SDK
    js_content = f'window.process = {{ env: {{ API_KEY: "{api_key}" }} }};'
    response = make_response(js_content)
    response.headers['Content-Type'] = 'application/javascript'
    # Ensure the browser doesn't cache the API key config
    response.headers['Cache-Control'] = 'no-store, no-cache, must-revalidate, max-age=0'
    return response

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    """
    Smart routing: Serves requested static files if they exist, 
    otherwise falls back to index.html for SPA route handling.
    """
    if path != "" and os.path.exists(os.path.join(app.static_folder, path)):
        return send_from_directory(app.static_folder, path)
    else:
        return send_from_directory(app.static_folder, 'index.html')

if __name__ == '__main__':
    # Configuration for local deployment
    PORT = int(os.getenv('PORT', 5000))
    HOST = '0.0.0.0' # Allows access from other devices on the same network
    
    print("\n" + "="*60)
    print("          NutriAI - LOCAL DEPLOYMENT SERVER")
    print("="*60)
    print(f" URL: http://localhost:{PORT}")
    print(f" LAN: http://{HOST}:{PORT}")
    print(" Status: ACTIVE")
    print("="*60 + "\n")
    
    app.run(host=HOST, port=PORT, debug=False)
