const core = require('@actions/core');
const github = require('@actions/github');

async function run() {
  try {
    const requiredLabels = core.getInput('required-labels')
      .split(',').map(s => s.trim()).filter(s => s.length > 0);
    const pr = github.context.payload.pull_request;
    if (!pr) {
      core.setFailed('This action only works on pull_request events');
      return;
    }
    if (requiredLabels.length === 0) {
      core.info('No required labels specified');
      core.setOutput('valid', 'true'); return;
    }
    const prLabels = (pr.labels || []).map(l => l.name.toLowerCase());
    const missing = requiredLabels.filter(l => !prLabels.includes(l.toLowerCase()));
    if (missing.length > 0) {
      core.setFailed('Missing required labels: ' + missing.join(', '));
      core.setOutput('valid', 'false');
      core.setOutput('missing', missing.join(','));
    } else {
      core.info('All required labels present: ' + requiredLabels.join(', '));
      core.setOutput('valid', 'true');
    }
  } catch (error) {
    core.setFailed(error.message);
  }
}
run();