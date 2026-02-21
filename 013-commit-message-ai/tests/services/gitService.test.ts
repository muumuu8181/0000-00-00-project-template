import { expect } from 'chai';
import sinon from 'sinon';
import { GitService } from '../../src/services/gitService';
import { SimpleGit } from 'simple-git';

describe('GitService', () => {
    let gitStub: sinon.SinonStubbedInstance<SimpleGit>;
    let gitService: GitService;

    beforeEach(() => {
        // Create a fake SimpleGit object
        // We only mock the methods we use
        gitStub = {
            diff: sinon.stub(),
            checkIsRepo: sinon.stub(),
        } as unknown as sinon.SinonStubbedInstance<SimpleGit>;

        gitService = new GitService('/path/to/repo', gitStub);
    });

    it('getStagedDiff should return the diff string', async () => {
        const expectedDiff = 'diff --git a/file.txt b/file.txt\nindex 1234567..89abcdef 100644\n--- a/file.txt\n+++ b/file.txt\n@@ -1 +1 @@\n-Hello\n+World';
        gitStub.diff.resolves(expectedDiff);

        const diff = await gitService.getStagedDiff();
        expect(diff).to.equal(expectedDiff);
        expect(gitStub.diff.calledWith(['--staged'])).to.be.true;
    });

    it('getStagedDiff should handle errors', async () => {
        gitStub.diff.rejects(new Error('Git error'));

        try {
            await gitService.getStagedDiff();
            expect.fail('Should have thrown an error');
        } catch (error: any) {
            expect(error.message).to.contain('Failed to get staged diff: Git error');
        }
    });

    it('isRepo should return true if checkIsRepo returns true', async () => {
        gitStub.checkIsRepo.resolves(true);
        expect(await gitService.isRepo()).to.be.true;
    });

    it('isRepo should return false if checkIsRepo returns false', async () => {
        gitStub.checkIsRepo.resolves(false);
        expect(await gitService.isRepo()).to.be.false;
    });

    it('isRepo should return false if checkIsRepo throws error', async () => {
        gitStub.checkIsRepo.rejects(new Error('Not a git repo'));
        expect(await gitService.isRepo()).to.be.false;
    });
});
