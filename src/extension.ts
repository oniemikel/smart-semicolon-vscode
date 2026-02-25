import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
    let disposable = vscode.commands.registerCommand('smartSemicolon.enter', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {return;}

        const document = editor.document;
        const selection = editor.selection;
        const line = document.lineAt(selection.active.line);
        const text = line.text.trim();

        // --- セミコロンを付けたくない条件（判定ロジック） ---
        const skipPatterns = [
            /^#/,           // プリプロセッサ (#include など)
            /\{$/,          // 行末が { (関数定義やif開始)
            /\}$/,          // 行末が }
            /^if\s*\(/,     // if文
            /^for\s*\(/,    // for文
            /^while\s*\(/,  // while文
            /\/\/.*$/,      // コメント行
            /^$/            // 空行
        ];

        const needsSemicolon = !skipPatterns.some(pattern => pattern.test(text)) && !text.endsWith(';');

        await editor.edit(editBuilder => {
            if (needsSemicolon) {
                // 行末に移動してセミコロンを挿入
                const lineEnd = line.range.end;
                editBuilder.insert(lineEnd, ';');
            }
        });

        // 最後に改行を実行（標準の改行コマンドを呼ぶ）
        await vscode.commands.executeCommand('type', { source: 'keyboard', text: '\n' });
    });

    context.subscriptions.push(disposable);
}