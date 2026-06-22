import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";

const sns = new SNSClient({ region: "us-east-1" });

export const handler = async (event) => {
  console.log("Event:", JSON.stringify(event, null, 2));

  const record = event.Records[0];
  const bucket = record.s3.bucket.name;
  const key = decodeURIComponent(record.s3.object.key);

  // Expected key:
  // uploads/timestamp_name_email_filename.pdf
  const parts = key.split("_");

  const name = parts[1]?.replace(/-/g, " ") || "Unknown User";
  const email = parts[2]?.replace(/-/g, "@") || "Unknown Email";

  const message = `
${name} (${email}) has uploaded a file.

Bucket: ${bucket}
File Path: ${key}
`;

  const command = new PublishCommand({
    TopicArn: "arn:aws:sns:us-east-1:652820460073:file-upload-topic",
    Subject: "New File Uploaded to S3",
    Message: message,
  });

  await sns.send(command);

  return { statusCode: 200 };
};