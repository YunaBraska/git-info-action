import {execFileSync} from "child_process";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";

test('reads Git history from the selected project inside the workspace', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'git-info-'));
    try {
        const workspace = path.join(root, 'workspace');
        const project = path.join(workspace, 'sub');
        fs.mkdirSync(project, {recursive: true});
        execFileSync('git', ['init', '-b', 'main'], {cwd: project});
        execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.org',
            'commit', '--allow-empty', '-m', 'Initial commit'], {cwd: project});
        const sha = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: project, encoding: 'utf8'}).trim();

        const result = execFileSync(process.execPath, [path.join(__dirname, '../dist/index.js')], {
            cwd: root,
            encoding: 'utf8',
            env: {PATH: process.env.PATH, GITHUB_WORKSPACE: workspace, 'INPUT_WORK-DIR': 'sub'}
        });

        expect(result).toContain(sha);
        expect(result).toContain('"repo_name": "sub"');
    } finally {
        fs.rmSync(root, {recursive: true, force: true});
    }
});
