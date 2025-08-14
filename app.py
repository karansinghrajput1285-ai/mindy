import json

from flask import Flask, render_template, request, redirect, url_for, session

app = Flask(__name__)
app.secret_key = 'your_secret_key'  # Required for sessions

USERNAME = "admin"
PASSWORD = "1234"

@app.route('/')
def home():
    import os
    games = []
    game_dir = app.config['UPLOAD_FOLDER']

    if os.path.exists(game_dir):
        game_folders = [
            (game_name, os.path.getmtime(os.path.join(game_dir, game_name)))
            for game_name in os.listdir(game_dir)
            if os.path.isdir(os.path.join(game_dir, game_name))
        ]

        # Sort by modification time, newest first
        game_folders.sort(key=lambda x: x[1], reverse=True)

        for game_name, _ in game_folders:
            games.append({
                'name': game_name,
                'image': f'{game_name}.jpg'
            })

    return render_template("index.html", games=json.dumps(games))

@app.route('/login', methods=['POST'])
def login():
    email = request.form['email']
    password = request.form['password']
    if email == USERNAME and password == PASSWORD:
        session['logged_in'] = True
        return redirect(url_for('admin_panel'))
    else:
        return "Login failed. Try again."
import os
from werkzeug.utils import secure_filename

UPLOAD_FOLDER = 'static/script/game-script'
IMAGE_FOLDER = 'static/style/image'

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['IMAGE_FOLDER'] = IMAGE_FOLDER

@app.route('/upload_game', methods=['POST']) 
def upload_game():
    if 'logged_in' not in session or not session['logged_in']:
        return redirect(url_for('home'))

    game_name = request.form['game_name']
    html_file = request.files['html_file']
    css_file = request.files['css_file']
    js_file = request.files['js_file']
    image = request.files['image']

    # Create game folder inside game-script
    game_folder = os.path.join(app.config['UPLOAD_FOLDER'], game_name)
    os.makedirs(game_folder, exist_ok=True)

    # Save HTML, CSS, JS files with the game name
    html_file.save(os.path.join(game_folder, secure_filename(f"{game_name}.html")))
    css_file.save(os.path.join(game_folder, secure_filename(f"{game_name}.css")))
    js_file.save(os.path.join(game_folder, secure_filename(f"{game_name}.js")))

    # Save the image using the game name for consistent matching
    image_filename = f"{game_name}.jpg"
    image.save(os.path.join(app.config['IMAGE_FOLDER'], image_filename))

    return redirect(url_for('home'))



@app.route('/admin')
def admin_panel():
    if 'logged_in' in session and session['logged_in']:
        return render_template("admin.html")  # This page shows "Add Game" button
    else:
        return redirect(url_for('home'))

@app.route('/logout')
def logout():
    session.pop('logged_in', None)
    return redirect(url_for('home'))

if __name__ == '__main__':
    app.run(debug=True)
