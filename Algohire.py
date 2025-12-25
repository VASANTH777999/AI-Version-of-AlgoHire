# -*- coding: utf-8 -*-
import os
import sys
import subprocess
import time
import webbrowser
import argparse

# Set UTF-8 encoding for Windows console
if sys.platform == 'win32':
    import codecs
    sys.stdout = codecs.getwriter('utf-8')(sys.stdout.buffer, 'strict')
    sys.stderr = codecs.getwriter('utf-8')(sys.stderr.buffer, 'strict')

ROOT = os.path.dirname(os.path.abspath(__file__))
IS_WINDOWS = os.name == 'nt'

def cmd_name(base):
    if IS_WINDOWS:
        if base.lower() == 'npm':
            return 'npm.cmd'
        if base.lower() == 'node':
            return 'node.exe'
        if base.lower() == 'docker':
            return 'docker'
        if base.lower() == 'docker-compose':
            return 'docker-compose'
    return base

def ensure_dir(p):
    if not os.path.exists(p):
        os.makedirs(p)

def run(cmd, cwd=None):
    return subprocess.run(cmd, cwd=cwd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)

def module_installed(dirpath, module_name):
    return os.path.exists(os.path.join(dirpath, 'node_modules', module_name))

def ensure_npm_deps(dirpath, required_modules=None):
    required_modules = required_modules or []
    node_modules = os.path.join(dirpath, 'node_modules')
    need_install = not os.path.exists(node_modules) or any(not module_installed(dirpath, m) for m in required_modules)
    if need_install:
        print(f"Installing dependencies in {dirpath}...")
        r = run([cmd_name('npm'), 'install'], cwd=dirpath)
        print(r.stdout)

def check_docker():
    """Check if Docker is installed and running"""
    try:
        result = run([cmd_name('docker'), '--version'])
        if result.returncode == 0:
            result = run([cmd_name('docker'), 'ps'])
            return result.returncode == 0
    except FileNotFoundError:
        pass
    return False

def check_docker_compose():
    """Check if docker-compose is installed"""
    try:
        result = run([cmd_name('docker-compose'), '--version'])
        return result.returncode == 0
    except FileNotFoundError:
        pass
    return False

def run_with_docker():
    """Run the application using Docker"""
    print('[DOCKER] Starting ALgoHire Video with Docker...')
    print('Services: PostgreSQL, Redis, Backend (TypeScript), Frontend')
    print('')
    
    if not check_docker_compose():
        print('[ERROR] docker-compose not found. Please install Docker Compose.')
        sys.exit(1)
    
    print('Stopping existing containers...')
    subprocess.run([cmd_name('docker-compose'), 'down'], cwd=ROOT)
    
    print('Building and starting containers...')
    docker_process = subprocess.Popen(
        [cmd_name('docker-compose'), 'up', '--build'],
        cwd=ROOT
    )
    
    print('Waiting for services to start...')
    time.sleep(15)
    
    url = 'http://localhost:5173/'
    print('')
    print('[OK] Application is running!')
    print('[WEB] Frontend: {}'.format(url))
    print('[API] Backend API: http://localhost:4000')
    print('[DB]  PostgreSQL: localhost:5432')
    print('[CACHE] Redis: localhost:6379')
    print('')
    print('Press Ctrl+C to stop all services.')
    
    try:
        webbrowser.open(url)
    except Exception:
        pass
    
    try:
        docker_process.wait()
    except KeyboardInterrupt:
        print('\\n\\nStopping containers...')
        subprocess.run([cmd_name('docker-compose'), 'down'], cwd=ROOT)
        print('[OK] All services stopped.')

def run_with_npm():
    """Run the application using npm (development mode)"""
    npm_check = run([cmd_name('npm'), '-v'])
    if npm_check.returncode != 0:
        print('[ERROR] npm is required. Please install Node.js/npm and rerun.')
        sys.exit(1)

    server_dir = os.path.join(ROOT, 'server')
    client_dir = os.path.join(ROOT, 'client')

    ensure_dir(server_dir)
    ensure_dir(client_dir)

    # Install dependencies
    ensure_npm_deps(server_dir)
    ensure_npm_deps(client_dir, required_modules=['react-router-dom', 'three', '@tanstack/react-query'])

    print('[START] Starting backend (TypeScript with tsx)...')
    backend = subprocess.Popen([cmd_name('npm'), 'run', 'dev'], cwd=server_dir)

    print('[START] Starting frontend (Vite)...')
    frontend = subprocess.Popen([cmd_name('npm'), 'run', 'dev'], cwd=client_dir)

    time.sleep(8)
    url = 'http://localhost:5173/'
    print('')
    print('[OK] Application is running!')
    print('[WEB] Open: {}'.format(url))
    print('[NOTE] Make sure PostgreSQL (port 5432) and Redis (port 6379) are running locally')
    print('')
    print('Press Ctrl+C to stop.')
    
    try:
        webbrowser.open(url)
    except Exception:
        pass

    try:
        backend.wait()
        frontend.wait()
    except KeyboardInterrupt:
        pass
    finally:
        try:
            backend.terminate()
        except Exception:
            pass
        try:
            frontend.terminate()
        except Exception:
            pass

def main():
    parser = argparse.ArgumentParser(description='ALgoHire Video - One-Command Launcher')
    parser.add_argument('--docker', action='store_true', help='Run with Docker (production mode)')
    parser.add_argument('--dev', action='store_true', help='Run with npm (development mode)')
    args = parser.parse_args()

    print('=' * 60)
    print('ALgoHire Video Platform - AI Assistant Edition')
    print('=' * 60)
    print('')

    if args.docker:
        if not check_docker():
            print('[ERROR] Docker is not installed or not running.')
            print('Please install Docker Desktop and ensure it is running.')
            sys.exit(1)
        run_with_docker()
    elif args.dev:
        run_with_npm()
    else:
        # Auto-detect
        if check_docker() and check_docker_compose():
            print('[OK] Docker detected - using Docker mode')
            print('    (Use --dev flag to force npm mode)')
            print('')
            run_with_docker()
        else:
            print('[INFO] Docker not available - using npm mode')
            print('       (Install Docker to use containerized deployment)')
            print('       (Requires PostgreSQL and Redis running locally)')
            print('')
            run_with_npm()

if __name__ == '__main__':
    main()
