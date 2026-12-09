/* eslint-disable import/extensions, import/no-absolute-path */
import { SNSHandler } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { DBEventItem, Event, VenueType, EventType } from "../shared/types";
import { createDDbDocClient } from "../shared/db";

const ddbDocClient = createDDbDocClient();

export const handler: SNSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));

  const snsMessage = event.Records[0].Sns;

  const message = JSON.parse(snsMessage.Message) as Event;

  const item: DBEventItem = {
    ...message,
    venueType: snsMessage.MessageAttributes.venue_type.Value.toString() as VenueType,
    eventType: snsMessage.MessageAttributes.event_type.Value.toString() as EventType
  }

  if (item.eventType === "Sport" && item.venueType === "Theatre") {
    throw new Error("A Sport event cannot be held in a Theatre venue");
  }

  await ddbDocClient.send(
    new PutCommand({
      TableName: process.env.TABLE_NAME,
      Item: item
    })
  )

};
