import { expect } from 'chai';
import sinon from 'sinon';
import { GenerateCommitMessageCommand } from '../../src/commands/generateCommitMessage';
import { AIService } from '../../src/services/aiService';
import { GitService } from '../../src/services/gitService';
import { ISCMService } from '../../src/interfaces/ISCMService';
import { IMessageService } from '../../src/interfaces/IMessageService';

describe('GenerateCommitMessageCommand', () => {
    let scmStub: { setCommitMessage: sinon.SinonStub; getRootPath: sinon.SinonStub };
    let messageStub: { showErrorMessage: sinon.SinonStub; showInformationMessage: sinon.SinonStub; withProgress: sinon.SinonStub };
    let aiStub: sinon.SinonStubbedInstance<AIService>;
    let gitStub: sinon.SinonStubbedInstance<GitService>;
    let gitFactoryStub: sinon.SinonStub;

    let command: GenerateCommitMessageCommand;

    beforeEach(() => {
        // Mock Interfaces
        scmStub = {
            setCommitMessage: sinon.stub(),
            getRootPath: sinon.stub(),
        };

        messageStub = {
            showErrorMessage: sinon.stub(),
            showInformationMessage: sinon.stub(),
            withProgress: sinon.stub().callsFake(async (cb) => cb()), // Immediately execute task
        };

        // Mock Classes
        aiStub = sinon.createStubInstance(AIService);
        gitStub = sinon.createStubInstance(GitService);

        gitFactoryStub = sinon.stub().returns(gitStub);

        command = new GenerateCommitMessageCommand(
            scmStub as unknown as ISCMService,
            aiStub,
            messageStub as unknown as IMessageService,
            gitFactoryStub
        );
    });

    it('should generate and set commit message', async () => {
        scmStub.getRootPath.returns('/repo');
        gitStub.isRepo.resolves(true);
        gitStub.getStagedDiff.resolves('diff');
        aiStub.generateCommitMessage.resolves('feat: message');

        await command.execute();

        expect(gitFactoryStub.calledWith('/repo')).to.be.true;
        expect(gitStub.getStagedDiff.called).to.be.true;
        expect(aiStub.generateCommitMessage.calledWith('diff')).to.be.true;
        expect(scmStub.setCommitMessage.calledWith('feat: message')).to.be.true;
    });

    it('should show error if no repo found', async () => {
        scmStub.getRootPath.returns(undefined);

        await command.execute();

        expect(messageStub.showErrorMessage.calledWith('No git repository found.')).to.be.true;
        expect(gitFactoryStub.called).to.be.false;
    });

    it('should show error if not a valid git repo', async () => {
        scmStub.getRootPath.returns('/repo');
        gitStub.isRepo.resolves(false);

        await command.execute();

        expect(messageStub.showErrorMessage.calledWith('Not a valid git repository.')).to.be.true;
    });

    it('should show info if no staged changes', async () => {
        scmStub.getRootPath.returns('/repo');
        gitStub.isRepo.resolves(true);
        gitStub.getStagedDiff.resolves('');

        await command.execute();

        expect(messageStub.showInformationMessage.calledWith('No staged changes found.')).to.be.true;
    });

    it('should show error if AI fails', async () => {
        scmStub.getRootPath.returns('/repo');
        gitStub.isRepo.resolves(true);
        gitStub.getStagedDiff.resolves('diff');
        aiStub.generateCommitMessage.rejects(new Error('AI Error'));

        await command.execute();

        expect(messageStub.showErrorMessage.calledWith('AI Error')).to.be.true;
    });
});
